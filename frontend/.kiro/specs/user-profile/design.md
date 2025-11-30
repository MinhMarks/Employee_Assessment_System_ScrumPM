# Design Document - User Profile

## Overview

Tính năng User Profile được thiết kế để cung cấp một trang web hoàn chỉnh cho phép người dùng xem và quản lý thông tin cá nhân của họ. Thiết kế tận dụng các UI components có sẵn từ shadcn/ui, tích hợp với Supabase để xác thực và lưu trữ dữ liệu, và tuân theo design patterns hiện tại của dự án.

## Architecture

### High-Level Architecture

```
┌─────────────────┐
│  Profile Page   │
│   (Route: /profile)
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
┌───▼──┐  ┌──▼────────┐
│ UI   │  │  Hooks    │
│ Comp │  │  Layer    │
└───┬──┘  └──┬────────┘
    │        │
    └────┬───┘
         │
    ┌────▼─────────┐
    │   Supabase   │
    │   Client     │
    └──────────────┘
```

### Technology Stack

- **Frontend Framework**: React 18 + TypeScript
- **UI Components**: shadcn/ui (Radix UI + Tailwind CSS)
- **Form Management**: React Hook Form + Zod validation
- **State Management**: TanStack Query (React Query)
- **Backend/Auth**: Supabase
- **Routing**: React Router v6
- **Styling**: Tailwind CSS

## Components and Interfaces

### 1. Page Component

**File**: `src/pages/Profile.tsx`

Trang chính hiển thị profile người dùng với layout responsive.

**Props**: None (sử dụng auth context từ Supabase)

**Responsibilities**:
- Kiểm tra authentication status
- Redirect đến /login nếu chưa đăng nhập
- Render layout chính với các sections
- Quản lý state của edit mode

**Layout Structure**:
```
┌─────────────────────────────────────┐
│         Header / Navigation         │
├─────────────────────────────────────┤
│  ┌───────────┐  ┌────────────────┐ │
│  │           │  │                │ │
│  │  Avatar   │  │  Profile Info  │ │
│  │  Section  │  │  Section       │ │
│  │           │  │                │ │
│  └───────────┘  └────────────────┘ │
│                                     │
│  ┌──────────────────────────────┐  │
│  │   Security Section           │  │
│  │   (Change Password)          │  │
│  └──────────────────────────────┘  │
└─────────────────────────────────────┘
```

### 2. ProfileHeader Component

**File**: `src/components/profile/ProfileHeader.tsx`

Hiển thị avatar và thông tin cơ bản của người dùng.

**Props**:
```typescript
interface ProfileHeaderProps {
  user: User;
  onAvatarChange: (file: File) => Promise<void>;
  isUploading: boolean;
}
```

**Features**:
- Hiển thị avatar với fallback (initials)
- Upload avatar mới khi click
- Loading state khi đang upload
- Hiển thị tên và email

### 3. ProfileInfoForm Component

**File**: `src/components/profile/ProfileInfoForm.tsx`

Form chỉnh sửa thông tin cá nhân.

**Props**:
```typescript
interface ProfileInfoFormProps {
  user: User;
  onSubmit: (data: ProfileFormData) => Promise<void>;
  isLoading: boolean;
}
```

**Form Fields**:
- Full Name (required, 2-100 characters)
- Email (readonly, hiển thị từ auth)
- Role (readonly, hiển thị từ database)

**Validation Schema** (Zod):
```typescript
const profileSchema = z.object({
  fullName: z.string()
    .min(2, "Tên phải có ít nhất 2 ký tự")
    .max(100, "Tên không được quá 100 ký tự"),
});
```

### 4. ChangePasswordDialog Component

**File**: `src/components/profile/ChangePasswordDialog.tsx`

Dialog để thay đổi mật khẩu.

**Props**:
```typescript
interface ChangePasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: PasswordFormData) => Promise<void>;
}
```

**Form Fields**:
- New Password (required, min 8 characters)
- Confirm Password (required, must match)

**Validation Schema** (Zod):
```typescript
const passwordSchema = z.object({
  newPassword: z.string()
    .min(8, "Mật khẩu phải có ít nhất 8 ký tự"),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Mật khẩu xác nhận không khớp",
  path: ["confirmPassword"],
});
```

### 5. Custom Hooks

**File**: `src/hooks/useProfile.ts`

Hook quản lý profile data và operations.

```typescript
interface UseProfileReturn {
  user: User | null;
  isLoading: boolean;
  updateProfile: (data: ProfileFormData) => Promise<void>;
  uploadAvatar: (file: File) => Promise<void>;
  changePassword: (newPassword: string) => Promise<void>;
}

function useProfile(): UseProfileReturn
```

**Responsibilities**:
- Fetch user data từ Supabase
- Cache data với React Query
- Provide mutation functions
- Handle errors và loading states

## Data Models

### User Profile Data Structure

```typescript
interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: 'admin' | 'manager' | 'employee';
  createdAt: string;
  updatedAt: string;
}
```

### Supabase Tables

**Table**: `profiles`

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'employee',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Storage Bucket**: `avatars`

- Public bucket để lưu trữ avatar images
- Path format: `{user_id}/{timestamp}.{extension}`
- Max file size: 5MB
- Allowed formats: JPG, PNG, WEBP

### API Operations

**Get Profile**:
```typescript
const { data, error } = await supabase
  .from('profiles')
  .select('*')
  .eq('id', userId)
  .single();
```

**Update Profile**:
```typescript
const { error } = await supabase
  .from('profiles')
  .update({ full_name: newName, updated_at: new Date() })
  .eq('id', userId);
```

**Upload Avatar**:
```typescript
const { data, error } = await supabase.storage
  .from('avatars')
  .upload(`${userId}/${timestamp}.${ext}`, file);
```

**Change Password**:
```typescript
const { error } = await supabase.auth
  .updateUser({ password: newPassword });
```

## Error Handling

### Error Types

1. **Authentication Errors**
   - User not logged in → Redirect to /login
   - Session expired → Show toast, redirect to /login

2. **Validation Errors**
   - Form validation → Display inline errors
   - File validation → Show toast with specific message

3. **Network Errors**
   - Upload failed → Show retry option
   - Update failed → Show error toast with message

4. **Permission Errors**
   - Unauthorized access → Redirect to dashboard

### Error Display Strategy

- **Form Errors**: Inline validation messages dưới mỗi field
- **Operation Errors**: Toast notifications (sử dụng sonner)
- **Critical Errors**: Alert dialog với option retry hoặc cancel

### Error Messages (Vietnamese)

```typescript
const ERROR_MESSAGES = {
  AUTH_REQUIRED: "Vui lòng đăng nhập để tiếp tục",
  UPDATE_FAILED: "Không thể cập nhật thông tin. Vui lòng thử lại",
  UPLOAD_FAILED: "Không thể tải ảnh lên. Vui lòng thử lại",
  FILE_TOO_LARGE: "File quá lớn. Kích thước tối đa là 5MB",
  INVALID_FILE_TYPE: "Định dạng file không hợp lệ. Chỉ chấp nhận JPG, PNG, WEBP",
  PASSWORD_UPDATE_FAILED: "Không thể đổi mật khẩu. Vui lòng thử lại",
  NETWORK_ERROR: "Lỗi kết nối. Vui lòng kiểm tra internet",
};
```

## Testing Strategy

### Unit Tests

**Components to Test**:
- ProfileInfoForm validation logic
- ChangePasswordDialog validation logic
- File upload validation (size, type)

**Test Cases**:
```typescript
describe('ProfileInfoForm', () => {
  it('validates name length correctly')
  it('displays validation errors')
  it('calls onSubmit with correct data')
})

describe('ChangePasswordDialog', () => {
  it('validates password length')
  it('validates password confirmation match')
  it('shows error for mismatched passwords')
})
```

### Integration Tests

**Scenarios**:
1. Load profile page → Display user data
2. Update profile → Save to database → Show success
3. Upload avatar → Upload to storage → Update URL → Display new avatar
4. Change password → Update auth → Show success → Close dialog

### Manual Testing Checklist

- [ ] Profile loads correctly for authenticated user
- [ ] Redirect works for unauthenticated user
- [ ] Form validation works for all fields
- [ ] Profile update saves correctly
- [ ] Avatar upload works with valid files
- [ ] Avatar upload rejects invalid files
- [ ] Password change works with valid input
- [ ] Error messages display correctly
- [ ] Responsive layout works on mobile
- [ ] Responsive layout works on tablet
- [ ] Responsive layout works on desktop

## UI/UX Considerations

### Responsive Breakpoints

- **Mobile**: < 768px - Single column layout
- **Tablet**: 768px - 1024px - Two column layout
- **Desktop**: > 1024px - Two column layout with wider spacing

### Loading States

- **Initial Load**: Skeleton loaders cho avatar và form fields
- **Form Submit**: Button disabled với spinner
- **Avatar Upload**: Progress indicator hoặc spinner overlay

### Success Feedback

- **Profile Update**: Toast notification "Cập nhật thành công" (3s)
- **Avatar Upload**: Immediate visual update + toast
- **Password Change**: Toast + auto-close dialog

### Accessibility

- Proper ARIA labels cho tất cả form fields
- Keyboard navigation support
- Focus management trong dialogs
- Alt text cho avatar images
- Error announcements cho screen readers

## Security Considerations

1. **Authentication**: Verify user session trước khi load/update data
2. **Authorization**: Chỉ cho phép user update profile của chính họ
3. **File Upload**: Validate file type và size ở cả client và server
4. **Password**: Không hiển thị password cũ, chỉ cho phép set password mới
5. **XSS Protection**: Sanitize user input trước khi display
6. **CSRF**: Sử dụng Supabase auth tokens

## Performance Optimization

1. **Image Optimization**: Resize avatar trước khi upload (max 512x512px)
2. **Caching**: Cache profile data với React Query (staleTime: 5 minutes)
3. **Lazy Loading**: Lazy load ChangePasswordDialog component
4. **Debouncing**: Debounce form validation (300ms)
5. **Optimistic Updates**: Update UI trước khi API response

## Future Enhancements

1. **Two-Factor Authentication**: Thêm option enable 2FA
2. **Activity Log**: Hiển thị lịch sử hoạt động của user
3. **Preferences**: Theme settings, language preferences
4. **Social Links**: Thêm links đến social media profiles
5. **Email Verification**: Flow để verify/change email address
