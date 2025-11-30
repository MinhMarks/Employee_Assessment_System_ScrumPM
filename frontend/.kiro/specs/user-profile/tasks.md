# Implementation Plan - User Profile

- [ ] 1. Thiết lập Supabase database schema và storage
  - Tạo profiles table với các columns: id, email, full_name, avatar_url, role, created_at, updated_at
  - Tạo storage bucket 'avatars' với public access
  - Thiết lập RLS (Row Level Security) policies cho profiles table
  - Tạo trigger tự động update updated_at timestamp
  - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [ ] 2. Tạo custom hook useProfile
  - Implement useProfile hook với React Query để fetch user data
  - Implement updateProfile mutation function
  - Implement uploadAvatar mutation function với file validation
  - Implement changePassword mutation function
  - Handle loading states và error states
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4, 3.5, 4.1, 4.2, 4.3, 4.4, 4.5_

- [ ] 3. Tạo ProfileHeader component
  - Tạo component hiển thị avatar với Avatar UI component từ shadcn/ui
  - Implement avatar fallback với user initials
  - Implement file input trigger khi click vào avatar
  - Implement file validation (type: JPG/PNG/WEBP, size: max 5MB)
  - Hiển thị loading state khi đang upload
  - Hiển thị tên và email của user
  - _Requirements: 1.1, 1.2, 1.3, 3.1, 3.2, 3.3, 3.4, 3.5_

- [ ] 4. Tạo ProfileInfoForm component
  - Tạo form với React Hook Form và Zod validation
  - Implement validation schema cho full_name (min 2, max 100 characters)
  - Tạo form fields: Full Name (editable), Email (readonly), Role (readonly)
  - Implement form submit handler gọi updateProfile mutation
  - Hiển thị inline validation errors
  - Hiển thị loading state trên submit button
  - Hiển thị success toast sau khi update thành công
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [ ] 5. Tạo ChangePasswordDialog component
  - Tạo Dialog component với shadcn/ui Dialog
  - Tạo form với React Hook Form và Zod validation
  - Implement validation schema cho password (min 8 characters, confirm match)
  - Tạo form fields: New Password, Confirm Password
  - Implement form submit handler gọi changePassword mutation
  - Hiển thị inline validation errors
  - Auto-close dialog sau khi đổi password thành công
  - Hiển thị success toast
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [ ] 6. Tạo Profile page component
  - Tạo Profile.tsx page component
  - Implement authentication check với Supabase auth
  - Implement redirect đến /login nếu chưa đăng nhập
  - Tạo responsive layout với Card components
  - Integrate ProfileHeader component
  - Integrate ProfileInfoForm component
  - Integrate ChangePasswordDialog component với trigger button
  - Implement skeleton loading states
  - _Requirements: 1.5, 2.1, 5.1, 5.2, 5.3, 5.4_

- [ ] 7. Thêm route cho Profile page
  - Thêm route /profile vào App.tsx
  - Thêm navigation link đến profile page trong header/sidebar (nếu có)
  - _Requirements: 1.1_

- [ ] 8. Implement error handling và user feedback
  - Tạo error messages constants (Vietnamese)
  - Implement error toast notifications cho tất cả operations
  - Implement success toast notifications
  - Handle network errors với retry option
  - Handle authentication errors với redirect
  - _Requirements: 2.5, 3.5, 4.5_

- [ ] 9. Optimize responsive design
  - Implement mobile layout (< 768px) với single column
  - Implement tablet/desktop layout (>= 768px) với two columns
  - Test và adjust spacing, font sizes cho các breakpoints
  - Ensure tất cả components responsive
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [ ]* 10. Write unit tests cho validation logic
  - Write tests cho ProfileInfoForm validation
  - Write tests cho ChangePasswordDialog validation
  - Write tests cho file upload validation trong useProfile hook
  - _Requirements: 2.2, 3.2, 3.3, 4.2, 4.3_

- [ ]* 11. Write integration tests
  - Test profile page load flow
  - Test update profile flow
  - Test upload avatar flow
  - Test change password flow
  - Test error handling flows
  - _Requirements: 1.1, 2.3, 3.4, 4.4_
