# Evershine Cleaners - Laundry Business Application

## Overview
A comprehensive laundry business management application for Evershine Cleaners that allows customers to book services online and enables staff to manage orders and operations.

## Authentication & Authorization
- Internet Identity integration for customer authentication
- Role-based access control with three roles: customer, staff, and admin
- Customers can only access their own data and place orders
- Staff can view and update order statuses
- Admins have full access to all features including pricing management and analytics

## Customer Features

### Landing Page
- Company branding and overview of Evershine Cleaners
- Services showcase with descriptions
- Pricing information display
- Professional design with light blue and white color scheme

### Service Booking
- Schedule laundry pickup and delivery with date/time selection
- Choose service types: wash & fold, dry cleaning
- View estimated cost based on selected services
- Submit booking requests

### Order Management
- View personal order history
- Track current orders with status updates: "Received", "In progress", "Out for delivery", "Completed"
- View order details including service type, pickup/delivery times, and cost

### Payment Processing
- Stripe integration for secure online payments
- Payment page for completing transactions
- Payment confirmation and receipt generation

## Admin & Staff Features

### Order Management Dashboard
- View all customer orders in a centralized interface
- Update order status throughout the cleaning process
- Manage delivery schedules and assignments
- Filter and search orders by status, date, or customer

### Customer Management
- View customer profiles and contact information
- Access complete order history for each customer
- Customer communication tools

### Business Management
- Edit pricing for different service types
- Manage service offerings and descriptions
- Update company information and branding

### Analytics Dashboard
- Display total number of orders
- Show total revenue metrics
- Track delivery progress and completion rates
- Generate business performance insights

## Data Storage

### Backend Data
- Customer profiles and contact information
- Order details including service type, dates, status, and pricing
- Service catalog with pricing information
- Payment transaction records
- Business analytics data

### File Storage
- Blob storage for uploaded receipts
- Before/after cleaning photos
- Customer-uploaded images of clothing items

## Technical Requirements
- Responsive design optimized for desktop and mobile devices
- Professional color scheme using light blues and whites
- Clean, modern interface suitable for a laundry business
- Secure payment processing through Stripe integration
- Real-time order status updates
