/**
 * Domain Types Index
 *
 * Central export point for all domain types.
 *
 * @module domain/types/index
 */

// Product types
export type {
  Product,
  ProductImage,
  ProductVariant,
  CreateProductDTO,
  UpdateProductDTO,
  ProductSearchParams,
  ProductSearchResult,
  ProductWithRelations,
  ProductPricing,
  ProductAnalytics,
  BulkProductOperation,
  BulkOperationResult,
  ProductImportData,
  ProductExportData,
  ProductValidationError,
  ProductValidationResult,
  ProductDomainEvent,
  ProductAggregate,
} from './product';

export {
  ProductStatus,
  InventoryStatus,
} from './product';

export {
  isValidProduct,
  isActiveProduct,
  isLowStockProduct,
  isOutOfStockProduct,
} from './product';

// Category types
export type {
  Category,
  CategoryWithRelations,
  CategoryHierarchy,
  CreateCategoryDTO,
  UpdateCategoryDTO,
  CategoryValidationResult,
  CategoryValidationError,
} from './category';

export {
  CategoryLevel,
  DEFAULT_GST_SLABS,
} from './category';

export {
  isValidCategory,
  isMainCategory,
  isSubCategory,
} from './category';

// Common types
export type {
  BaseEntity,
  ApiResponse,
  ApiError,
  PaginatedResponse,
  SearchParams,
  FilterParams,
  FileUpload,
  ImageUploadResult,
  ValidationError,
  ValidationResult,
  Money,
  DateRange,
  Address,
  ContactInfo,
  User,
  Store,
  StoreSettings,
  Analytics,
  Notification,
  Optional,
  RequiredFields,
  DeepPartial,
} from './common';

export {
  Status,
  SortOrder,
  UserRole,
  Permission,
  NotificationType,
} from './common';

export {
  isValidId,
  isValidEmail,
  isValidPhone,
  isValidMoney,
  isValidDateRange,
} from './common';

// Customer types
export type {
  Customer,
  IdType,
  IdDocument,
  CreateCustomerDTO,
  UpdateCustomerDTO,
  CustomerSearchParams,
  CustomerSearchResult,
} from './customer';

// Branch & Staff types
export type {
  Branch,
  BranchWithStaffCount,
  Staff,
  StaffWithBranch,
  StaffRole,
  CreateBranchDTO,
  UpdateBranchDTO,
  CreateStaffDTO,
  UpdateStaffDTO,
  BranchSearchParams,
  StaffSearchParams,
} from './branch';

// Banner types
export type {
  Banner,
  CreateBannerDTO,
  UpdateBannerDTO,
  BannerSearchParams,
} from './banner';

export {
  BannerRedirectType,
  BannerType,
  BannerPosition,
  BANNER_TYPE_LIMITS,
  validateBannerPosition,
} from './banner';

// Gallery types
export type {
  GalleryItem,
  CreateGalleryItemDTO,
  UpdateGalleryItemDTO,
} from './gallery';


// Inventory types
export type {
  ProductInventory,
  ProductInventoryWithBranch,
  CreateProductInventoryDTO,
  UpdateProductInventoryDTO,
  ProductInventorySearchParams,
} from './inventory';

// Branch inventory types
export type {
  BranchInventory,
  CreateBranchInventoryDTO,
  UpdateBranchInventoryDTO,
  BranchInventoryWithRelations,
  InventoryAdjustment,
} from './branch-inventory';

// Order types
export type {
  Order,
  OrderWithRelations,
  OrderItem,
  OrderStatusHistory,
  CreateOrderDTO,
  UpdateOrderDTO,
  ReturnOrderDTO,
  OrderSearchParams,
  OrderValidationResult,
  OrderSearchResult,
} from './order';

export {
  rentalDiscount,
  rentalTotalWithFees,
  OrderStatus,
  PaymentStatus,
  ConditionRating,
  DeliveryMethod,
} from './order';

// Settings types
export type {
  Setting,
  CreateSettingDTO,
  UpdateSettingDTO,
  SettingValidationResult,
} from './settings';

export {
  SettingKey,
  GSTIN_PATTERN,
  DEFAULT_GST_NUMBER,
} from './settings';

// Payment types
export type {
  Payment,
  PaymentWithRelations,
  CreatePaymentDTO,
  UpdatePaymentDTO,
  PaymentSearchParams,
} from './payment';

export {
  PaymentType,
  PaymentMode,
} from './payment';

// Calendar types
export type {
  CalendarEvent,
  DaySummary,
  CalendarMonthStats,
} from './calendarTypes';

// Report types
export type {
  ReportType,
  ReportMeta,
  ReportFilters,
  DayWiseBookingRow,
  DueOverdueRow,
  RevenueRow,
  RevenueDetailRow,
  RevenueReportData,
  TopCostumeRow,
  TopCustomerRow,
  RentalFrequencyRow,
  ROIRow,
  DeadStockRow,
  SalesByStaffRow,
  InventoryRevenueRow,
  CustomerEnquiry,
  CreateEnquiryDTO,
  GSTFilingRow,
  GSTFilingReport,
} from './report';

export { REPORT_LIST } from './report';

// Cleaning types
export type {
  CleaningRecord,
  CreateCleaningRecordDTO,
  UpdateCleaningRecordDTO,
  CleaningSearchParams,
} from './cleaning';

export {
  CleaningStatus,
  CleaningPriority,
} from './cleaning';

// Damage Assessment types
export type {
  DamageAssessment,
  DamageAssessmentWithProduct,
  CreateDamageAssessmentsDTO,
  UpdateDamageAssessmentDTO,
} from './damageAssessment';

export {
  DamageDecision,
} from './damageAssessment';
