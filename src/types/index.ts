export type UserRole = "ADMIN" | "OPERATOR" | "CUSTOMER";

export type RequestStatus =
  | "REQUESTED"
  | "APPROVED"
  | "REJECTED"
  | "SCHEDULED"
  | "COLLECTED"
  | "AWAITING_PAYMENT"
  | "PAID"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus = "UNPAID" | "PENDING" | "PAID" | "FAILED";
export type ProcessingStatus = "PENDING" | "PROCESSED";

export interface UserProfile {
  _id: string;
  id?: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  image?: string;
  role: UserRole;
  isActive: boolean;
  createdAt?: string;
  stats?: {
    totalAssigned: number;
    completedCount: number;
    activeCount: number;
    totalWeightCollectedKg: number;
  };
}

export interface WasteCategory {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  pricePerKg: number;
  acceptedExamples: string[];
  isActive: boolean;
  createdAt: string;
}

export interface CollectionArea {
  _id: string;
  name: string;
  city: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export interface RecyclingCenter {
  _id: string;
  name: string;
  address: string;
  city: string;
  contactPhone: string;
  acceptedTypes: string[];
  isActive: boolean;
}

export interface RequestWasteItem {
  _id?: string;
  categoryId: string;
  categoryName: string;
  unitPricePerKg: number;
  estimatedWeightKg: number;
  actualWeightKg?: number;
  description?: string;
  wasteImageUrl?: string;
}

export interface RecyclingRecordItem {
  _id: string;
  requestId: string;
  requestNumber: string;
  categoryId: string;
  categoryName: string;
  actualWeightKg: number;
  recyclableWeightKg: number;
  nonRecyclableWeightKg: number;
  recyclingCenterId?: string;
  recyclingCenterName?: string;
  processingNotes?: string;
  processingStatus: ProcessingStatus;
  processedAt?: string;
}

export interface PaymentTransactionItem {
  _id: string;
  requestId: string;
  requestNumber: string;
  customerId: string;
  transactionId: string;
  gateway: string;
  amount: number;
  currency: string;
  paymentMethod?: string;
  status: "PENDING" | "PAID" | "FAILED" | "CANCELLED";
  bankTranId?: string;
  cardType?: string;
  paidAt?: string;
  createdAt: string;
}

export interface CollectionRequestItem {
  _id: string;
  requestNumber: string;
  customerId: string;
  customerSnapshot: {
    name: string;
    email: string;
    phone: string;
  };
  assignedOperatorId?: string;
  operatorSnapshot?: {
    name: string;
    email: string;
    phone: string;
  };
  items: RequestWasteItem[];
  estimatedWeightTotalKg: number;
  actualWeightTotalKg?: number;
  estimatedFee: number;
  finalFee?: number;
  pickupAddress: string;
  areaId: string;
  areaName: string;
  city: string;
  preferredDate: string;
  preferredTimeSlot: string;
  additionalInstructions?: string;
  confirmedPickupDate?: string;
  confirmedTimeSlot?: string;
  collectionProofImage?: string;
  collectionNotes?: string;
  collectedAt?: string;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  rejectionReason?: string;
  cancellationReason?: string;
  statusHistory: {
    status: RequestStatus;
    note?: string;
    changedAt: string;
  }[];
  recyclingRecords?: RecyclingRecordItem[];
  paymentTransactions?: PaymentTransactionItem[];
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  type: string;
  relatedRequestId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
