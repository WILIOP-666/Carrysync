# Company Components

Folder ini berisi komponen-komponen untuk halaman Company Settings yang telah direfaktor dari file monolitik menjadi komponen-komponen yang lebih kecil dan mudah dimaintain.

## Struktur Komponen

### 1. `company-breadcrumb.tsx`
Komponen breadcrumb untuk navigasi halaman Company Settings.
- Menampilkan path: Dashboard > Settings > Company
- Menggunakan icon clients custom

### 2. `branch-card.tsx`
Komponen card untuk menampilkan informasi branch.
- Props:
  - `branch`: Data branch (id, name, location, email, phone, logo, tags)
  - `onEdit`: Callback function ketika tombol edit diklik
- Features:
  - Menampilkan logo atau inisial branch
  - Menampilkan informasi kontak
  - Tags dengan berbagai variant (warning, secondary, info, etc.)

### 3. `branch-form.tsx`
Komponen form reusable untuk input data branch.
- Props:
  - `formData`: Object berisi semua field form
  - `onFormDataChange`: Callback untuk update form data
  - `idPrefix`: Prefix untuk ID input (untuk menghindari duplikasi)
- Sections:
  - Company Information
  - Company Brand/Logo
  - Contact Information (Address, Phone, Email)

### 4. `branch-pagination.tsx`
Komponen pagination untuk list branch.
- Menampilkan tombol Previous/Next
- Menampilkan page numbers

### 5. `edit-branch-dialog.tsx`
Dialog modal untuk edit data branch.
- Props:
  - `open`: Status open/close dialog
  - `onOpenChange`: Callback untuk mengubah status dialog
  - `branch`: Data branch yang akan diedit
  - `formData`: Data form
  - `onFormDataChange`: Callback untuk update form
  - `onSave`: Callback ketika save diklik

### 6. `add-branch-dialog.tsx`
Dialog modal untuk tambah branch baru.
- Props sama seperti `edit-branch-dialog.tsx` kecuali tanpa prop `branch`

### 7. `index.ts`
File untuk export semua komponen dan types agar mudah diimport.

## Cara Penggunaan

```typescript
import {
    CompanyBreadcrumb,
    BranchCard,
    BranchPagination,
    EditBranchDialog,
    AddBranchDialog,
    type Branch,
    type FormData,
} from '@/components/company';
```

## Types

### Branch
```typescript
interface Branch {
    id: number;
    name: string;
    location: string;
    email: string;
    phone: string;
    logo?: string;
    tags: {
        label: string;
        variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'warning' | 'info'
    }[];
}
```

### FormData
```typescript
interface FormData {
    companyName: string;
    website: string;
    branchType: string;
    registeredBusinessName: string;
    registrationNumber: string;
    active: boolean;
    addressType: string;
    address: string;
    country: string;
    state: string;
    city: string;
    zipcode: string;
    contactType: string;
    phoneNumber: string;
    emailType: string;
    emailAddress: string;
}
```

## Manfaat Refactoring

1. **Maintainability**: Code lebih mudah dimaintain karena terpisah per komponen
2. **Reusability**: Komponen seperti `BranchForm` bisa digunakan kembali
3. **Testability**: Lebih mudah untuk test tiap komponen secara terpisah
4. **Readability**: File utama (company.tsx) menjadi lebih ringkas dan mudah dibaca
5. **Scalability**: Mudah untuk menambah fitur baru tanpa mempengaruhi komponen lain
