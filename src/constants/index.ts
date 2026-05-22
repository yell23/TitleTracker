export const SERVICE_TYPES = [
  { value: 'land_title_transfer', label: 'Land Title Transfer' },
  { value: 'deed_of_sale', label: 'Deed of Sale' },
  { value: 'estate_settlement', label: 'Estate Settlement' },
  { value: 'tax_declaration_transfer', label: 'Tax Declaration Transfer' },
  { value: 'affidavit_processing', label: 'Affidavit Processing' },
  { value: 'notarial_services', label: 'Notarial Services' },
  { value: 'land_registration', label: 'Land Registration' },
]

export const SERVICE_STATUSES = [
  { value: 'pending', label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'in_progress', label: 'In Progress', color: 'bg-blue-100 text-blue-800' },
  { value: 'on_hold', label: 'On Hold', color: 'bg-orange-100 text-orange-800' },
  { value: 'completed', label: 'Completed', color: 'bg-green-100 text-green-800' },
  { value: 'cancelled', label: 'Cancelled', color: 'bg-gray-100 text-gray-800' },
  { value: 'delayed', label: 'Delayed', color: 'bg-red-100 text-red-800' },
]

export const USER_ROLES = [
  { value: 'super_admin', label: 'Super Admin' },
  { value: 'lawyer', label: 'Lawyer/Admin' },
  { value: 'staff', label: 'Staff/Secretary' },
  { value: 'client', label: 'Client' },
]

export const NOTIFICATION_TYPES = [
  'status_update',
  'appointment_reminder',
  'document_uploaded',
  'payment_reminder',
  'missing_requirement',
  'general',
]

export const STORAGE_BUCKETS = {
  DOCUMENTS: 'legal-documents',
  AVATARS: 'profile-avatars',
  RECEIPTS: 'receipts',
}

export const PAGE_LIMITS = {
  TABLE_ROWS: 10,
  RECENT_ITEMS: 5,
}
