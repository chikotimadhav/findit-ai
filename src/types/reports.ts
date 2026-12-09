export type ItemCategory =
  | 'Wallets'
  | 'Phones'
  | 'ID cards'
  | 'Laptops'
  | 'Earphones'
  | 'Bottles'
  | 'Books'
  | 'Bags'
  | 'Keys'
  | 'Other'

export const ITEM_CATEGORIES: ItemCategory[] = [
  'Wallets',
  'Phones',
  'ID cards',
  'Laptops',
  'Earphones',
  'Bottles',
  'Books',
  'Bags',
  'Keys',
  'Other',
]

export type ReportStatus = 'active' | 'matched' | 'verifying' | 'recovered' | 'cancelled'

export type ContactPreference = 'in_app' | 'email' | 'phone'

export type CustodyStatus =
  | 'with_finder'
  | 'security_desk'
  | 'admin_office'
  | 'lost_and_found_bin'

export const CUSTODY_LABELS: Record<CustodyStatus, string> = {
  with_finder: 'With finder',
  security_desk: 'Campus security desk',
  admin_office: 'Admin office',
  lost_and_found_bin: 'Lost & Found bin',
}

export const CONTACT_LABELS: Record<ContactPreference, string> = {
  in_app: 'In-app messaging',
  email: 'Email',
  phone: 'Phone / SMS',
}

export interface UploadedImage {
  id: string
  name: string
  size: number
  type: string
  url: string
}

export interface LostItemReport {
  id: string
  kind: 'lost'
  ownerId: string
  ownerName: string
  itemName: string
  category: ItemCategory
  description: string
  brand: string
  color: string
  distinguishingFeatures: string
  lastSeenLocation: string
  dateLost: string
  approximateTimeLost: string
  images: UploadedImage[]
  contactPreference: ContactPreference
  status: ReportStatus
  createdAt: string
  updatedAt: string
  isDemo?: boolean
}

export interface FoundItemReport {
  id: string
  kind: 'found'
  ownerId: string
  ownerName: string
  itemName: string
  category: ItemCategory
  description: string
  brand: string
  color: string
  foundLocation: string
  dateFound: string
  approximateTimeFound: string
  images: UploadedImage[]
  custodyStatus: CustodyStatus
  /** Confidential details used only by Verification Agent / Admin. Never shown publicly. */
  privateIdentifyingDetails: string
  status: ReportStatus
  createdAt: string
  updatedAt: string
  isDemo?: boolean
}

export type AnyItemReport = LostItemReport | FoundItemReport
