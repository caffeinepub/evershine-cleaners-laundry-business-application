import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type Time = bigint;
export interface Service {
    id: string;
    serviceType: ServiceType;
    name: string;
    description: string;
    price: bigint;
}
export interface CustomerProfile {
    name: string;
    email: string;
    address: string;
    phone: string;
    registeredAt: Time;
}
export interface Order {
    id: string;
    status: OrderStatus;
    serviceType: ServiceType;
    receipt?: ExternalBlob;
    customer: Principal;
    createdAt: Time;
    totalCost: bigint;
    deliveryTime: Time;
    updatedAt: Time;
    pickupTime: Time;
    paymentId?: string;
    photos: Array<ExternalBlob>;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export enum OrderStatus {
    outForDelivery = "outForDelivery",
    completed = "completed",
    inProgress = "inProgress",
    received = "received"
}
export enum ServiceType {
    washAndFold = "washAndFold",
    dryCleaning = "dryCleaning"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    createOrder(order: Order): Promise<void>;
    createService(service: Service): Promise<void>;
    getAllCustomerProfiles(): Promise<Array<[Principal, CustomerProfile]>>;
    getAllOrders(): Promise<Array<Order>>;
    getAllServices(): Promise<Array<Service>>;
    getAnalytics(): Promise<[bigint, bigint, bigint]>;
    getCallerProfile(): Promise<CustomerProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCompletedOrdersCount(): Promise<bigint>;
    getCustomerOrders(customer: Principal): Promise<Array<Order>>;
    getCustomerOrdersStatus(customer: Principal): Promise<Array<[string, OrderStatus]>>;
    getInProgressOrdersCount(): Promise<bigint>;
    getOrder(orderId: string): Promise<Order | null>;
    getOrdersByStatus(status: OrderStatus): Promise<Array<Order>>;
    getOrdersByStatusPaginated(status: OrderStatus, page: bigint, pageSize: bigint): Promise<Array<Order>>;
    getOutForDeliveryCount(): Promise<bigint>;
    getPrice(serviceId: string): Promise<bigint | null>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getTotalOrdersByStatus(status: OrderStatus): Promise<bigint>;
    getUserProfile(user: Principal): Promise<CustomerProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    saveCallerProfile(profile: CustomerProfile): Promise<void>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateOrderStatus(orderId: string, newStatus: OrderStatus): Promise<void>;
    updateService(service: Service): Promise<void>;
    uploadPhoto(orderId: string, blob: ExternalBlob): Promise<void>;
}
