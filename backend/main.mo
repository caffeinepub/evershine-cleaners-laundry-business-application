import Map "mo:core/Map";
import List "mo:core/List";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Float "mo:core/Float";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";

actor {
  // Mixin for blob storage
  include MixinStorage();

  //---------------------
  // Types
  //---------------------
  public type UserRole = AccessControl.UserRole;
  public type OrderStatus = { #received; #inProgress; #outForDelivery; #completed };
  public type ServiceType = { #washAndFold; #dryCleaning };

  public type Service = {
    id : Text;
    name : Text;
    description : Text;
    price : Nat;
    serviceType : ServiceType;
  };

  public type Order = {
    id : Text;
    customer : Principal;
    pickupTime : Time.Time;
    deliveryTime : Time.Time;
    serviceType : ServiceType;
    totalCost : Nat;
    status : OrderStatus;
    paymentId : ?Text;
    photos : [Storage.ExternalBlob];
    receipt : ?Storage.ExternalBlob;
    createdAt : Time.Time;
    updatedAt : Time.Time;
  };

  public type CustomerProfile = {
    name : Text;
    email : Text;
    phone : Text;
    address : Text;
    registeredAt : Time.Time;
  };

  //---------------------
  // State
  //---------------------
  // Service catalog
  let serviceCatalog = Map.singleton<Text, Service>("default", {
    id = "default";
    name = "Default Wash & Fold";
    description = "Basic wash and fold service";
    price = 2000;
    serviceType = #washAndFold;
  });

  // Customer profiles
  let customerProfiles = Map.empty<Principal, CustomerProfile>();

  // Orders
  let orders = Map.empty<Text, Order>();

  // Stripe config (var)
  var stripeConfig : ?Stripe.StripeConfiguration = null;

  // Authorization state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  //---------------------
  // Comparisons
  //---------------------
  module OrderStatus {
    public func compare(status1 : OrderStatus, status2 : OrderStatus) : Order.Order {
      switch (status1, status2) {
        case (#received, #received) { #equal };
        case (#received, _) { #less };
        case (_, #received) { #greater };
        case (#inProgress, #inProgress) { #equal };
        case (#inProgress, _) { #less };
        case (_, #inProgress) { #greater };
        case (#outForDelivery, #outForDelivery) { #equal };
        case (#outForDelivery, _) { #less };
        case (_, #outForDelivery) { #greater };
        case (#completed, #completed) { #equal };
      };
    };
  };

  //---------------------
  // Public Functions
  //---------------------

  // --- Stripe Integration ---

  public query func isStripeConfigured() : async Bool {
    stripeConfig != null;
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    await Stripe.getSessionStatus(getStripeConfig(), sessionId, transform);
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    stripeConfig := ?config;
  };

  func getStripeConfig() : Stripe.StripeConfiguration {
    switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?value) { value };
    };
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create checkout sessions");
    };
    await Stripe.createCheckoutSession(getStripeConfig(), caller, items, successUrl, cancelUrl, transform);
  };

  // --- Customer Methods ---

  public query ({ caller }) func getCallerProfile() : async ?CustomerProfile {
    customerProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerProfile(profile : CustomerProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    customerProfiles.add(caller, profile);
  };

  public shared ({ caller }) func createOrder(order : Order) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create orders");
    };

    // Verify the order belongs to the caller
    if (order.customer != caller) {
      Runtime.trap("Unauthorized: Can only create orders for yourself");
    };

    let orderWithTimestamps = {
      order with createdAt = Time.now();
      updatedAt = Time.now();
    };
    orders.add(orderWithTimestamps.id, orderWithTimestamps);
  };

  public shared ({ caller }) func uploadPhoto(orderId : Text, blob : Storage.ExternalBlob) : async () {
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order does not exist") };
      case (?order) {
        if (caller != order.customer and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only upload photos for your own orders");
        };
        let photosList = List.fromArray(order.photos);
        photosList.add(blob);
        let newPhotos = photosList.toArray();
        let updatedOrder = { order with photos = newPhotos };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  public query ({ caller }) func getOrder(orderId : Text) : async ?Order {
    switch (orders.get(orderId)) {
      case (null) { null };
      case (?order) {
        // Customers can only view their own orders, admins can view all
        if (caller != order.customer and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
        ?order;
      };
    };
  };

  public query ({ caller }) func getCustomerOrders(customer : Principal) : async [Order] {
    // Customers can only view their own orders, admins can view all
    if (caller != customer and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own orders");
    };
    orders.values().toArray().filter(func(order) { order.customer == customer });
  };

  public query ({ caller }) func getCustomerOrdersStatus(customer : Principal) : async [(Text, OrderStatus)] {
    // Customers can only view their own orders, admins can view all
    if (caller != customer and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own orders");
    };
    orders.values().toArray().filter(func(order) { order.customer == customer }).map(func(order) { (order.id, order.status) });
  };

  public query ({ caller }) func getAllServices() : async [Service] {
    switch (serviceCatalog.isEmpty()) {
      case (true) {
        Runtime.trap("No services available");
      };
      case (false) { serviceCatalog.values().toArray() };
    };
  };

  public query ({ caller }) func getPrice(serviceId : Text) : async ?Nat {
    switch (serviceCatalog.get(serviceId)) {
      case (null) { null };
      case (?service) { ?service.price };
    };
  };

  // --- Admin & Staff Methods ---

  public query ({ caller }) func getAllOrders() : async [Order] {
    // Only admin and staff can view all orders
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can view all orders");
    };
    orders.values().toArray();
  };

  public query ({ caller }) func getOrdersByStatus(status : OrderStatus) : async [Order] {
    // Only admin and staff can filter orders by status
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can view orders by status");
    };
    orders.values().toArray().filter(func(order) { order.status == status });
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Text, newStatus : OrderStatus) : async () {
    // Only admin and staff can update order status
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can update order status");
    };

    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order does not exist") };
      case (?order) {
        let updatedOrder = { order with status = newStatus; updatedAt = Time.now() };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  public shared ({ caller }) func updateService(service : Service) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update services");
    };
    serviceCatalog.add(service.id, service);
  };

  public query ({ caller }) func getAllCustomerProfiles() : async [(Principal, CustomerProfile)] {
    // Only admin and staff can view all customer profiles
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can view all customer profiles");
    };
    customerProfiles.toArray();
  };

  public query ({ caller }) func getAnalytics() : async (Nat, Nat, Nat) {
    // Only admins can view analytics
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view analytics");
    };
    let totalOrders = orders.size();
    let totalRevenue = computeTotalRevenue();
    let activeOrders = orders.values().toArray().filter(func(order) { order.status != #completed }).size();
    (totalOrders, totalRevenue, activeOrders);
  };

  public query ({ caller }) func getOrdersByStatusPaginated(status : OrderStatus, page : Nat, pageSize : Nat) : async [Order] {
    // Only admin and staff can view paginated orders
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can view orders");
    };
    let filteredOrders = orders.values().toArray().filter(func(order) { order.status == status });
    let start = page * pageSize;
    let end = Nat.min(start + pageSize, filteredOrders.size());
    if (start >= filteredOrders.size()) {
      return [];
    };
    filteredOrders.sliceToArray(start, end);
  };

  // --- Helper Functions ---

  func computeTotalRevenue() : Nat {
    orders.values().toArray().foldLeft(
      0,
      func(acc, order) {
        acc + order.totalCost;
      },
    );
  };

  public shared ({ caller }) func createService(service : Service) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create new services");
    };
    serviceCatalog.add(service.id, service);
  };

  public query ({ caller }) func getCompletedOrdersCount() : async Nat {
    // Only admin and staff can view order counts
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can view order statistics");
    };
    orders.values().toArray().filter(func(order) { order.status == #completed }).size();
  };

  public query ({ caller }) func getInProgressOrdersCount() : async Nat {
    // Only admin and staff can view order counts
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can view order statistics");
    };
    orders.values().toArray().filter(func(order) { order.status == #inProgress }).size();
  };

  public query ({ caller }) func getOutForDeliveryCount() : async Nat {
    // Only admin and staff can view order counts
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can view order statistics");
    };
    orders.values().toArray().filter(func(order) { order.status == #outForDelivery }).size();
  };

  public query ({ caller }) func getTotalOrdersByStatus(status : OrderStatus) : async Nat {
    // Only admin and staff can view order counts
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only staff and admins can view order statistics");
    };
    orders.values().toArray().filter(func(order) { order.status == status }).size();
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?CustomerProfile {
    // Users can view their own profile, admins can view any profile
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    customerProfiles.get(user);
  };
};
