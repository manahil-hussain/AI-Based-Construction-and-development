# Authentication System - UI Flow Guide

## Visual Layout

### 1. Landing Page (Before Login)
```
┌─────────────────────────────────────────────────┐
│ ARCHIE Logo    Navigation Links    [Sign In] ▼  │  ← New Auth Button
└─────────────────────────────────────────────────┘
│                                                   │
│   Welcome to ARCHIE                             │
│   GEN-AI ARCHITECTURE                           │
│                                                   │
│   [Launch Studio ⚡]                            │
└─────────────────────────────────────────────────┘
```

### 2. Auth Modal (Sign In)
```
┌──────────────────────────────────────┐
│ Sign In                           [×] │
├──────────────────────────────────────┤
│                                      │
│  [Google Button]  [Facebook Button]  │
│                                      │
│  ─────────────────or─────────────── │
│                                      │
│  Email Address                       │
│  [your@email.com             ]       │
│                                      │
│  Password                            │
│  [••••••••••              ]           │
│                                      │
│  [Sign In]                           │
│                                      │
│  Don't have an account?              │
│  [Create one here]   ← Toggle link   │
│                                      │
└──────────────────────────────────────┘
```

### 3. Auth Modal (Sign Up)
```
┌──────────────────────────────────────┐
│ Create Account                   [×] │
├──────────────────────────────────────┤
│                                      │
│  [Google Button]  [Facebook Button]  │
│                                      │
│  ─────────────────or─────────────── │
│                                      │
│  Email Address                       │
│  [your@email.com             ]       │
│                                      │
│  Password                            │
│  [••••••••••              ]           │
│                                      │
│  Confirm Password                    │
│  [••••••••••              ]           │
│                                      │
│  [Create Account]                    │
│                                      │
│  Already have an account?            │
│  [Sign in here]   ← Toggle link      │
│                                      │
└──────────────────────────────────────┘
```

### 4. Logged In State - Header
```
┌──────────────────────────────────────────────────┐
│ ARCHIE Logo    Navigation Links   [👤 john] ▼    │
└──────────────────────────────────────────────────┘

Dropdown when clicked:
┌────────────────────────────┐
│ john@example.com           │
├────────────────────────────┤
│ [Sign Out]                 │
└────────────────────────────┘
```

### 5. Dashboard View (Logged In)
```
┌──────────────────────────────────────────────────┐
│ ARCHIE    [☰]  ...  Navigation...  [👤 john] ▼  │
└──────────────────────────────────────────────────┘
│  ◄────────────────────────────────────────────────│
│  │                                                │
│  │  📐 Blueprint Workspace                        │
│  │  📊 Quantities & Costing              [Live]   │
│  │  🍃 Eco-Sustainable Audit                      │
│  │  🏠 AI 3D Renders                              │
│  │  📋 Activity Log                               │
│  │                                                │
│  └────────────────────────────────────────────────│
│                                                   │
│  [Main Content Area - Blueprint Canvas, etc.]   │
│                                                   │
└──────────────────────────────────────────────────┘
```

## User Flow Diagram

```
START
  │
  ├─► Landing Page (Not Logged In)
  │    └─► Click [Sign In] button
  │         │
  │         ├─► AuthModal Opens
  │         │    │
  │         │    ├─► Click Google   ──► (Google OAuth)
  │         │    ├─► Click Facebook ──► (Facebook OAuth)
  │         │    └─► Email Method
  │         │         │
  │         │         ├─► New User?
  │         │         │    └─► "Don't have account? Create one here"
  │         │         │         └─► Sign Up Form
  │         │         │              ├─► Enter Email
  │         │         │              ├─► Enter Password
  │         │         │              ├─► Confirm Password
  │         │         │              └─► Click [Create Account]
  │         │         │
  │         │         └─► Existing User?
  │         │              └─► "Already have account? Sign in here"
  │         │                   └─► Sign In Form
  │         │                        ├─► Enter Email
  │         │                        ├─► Enter Password
  │         │                        └─► Click [Sign In]
  │         │
  │         └─► Auth Successful
  │              └─► Modal Closes
  │                   └─► Header Button Changes
  │
  ├─► Logged In State
  │    ├─► Header shows: [👤 username] ▼
  │    ├─► Click profile button
  │    │    └─► Dropdown shows "Sign Out"
  │    │
  │    ├─► Can access Dashboard
  │    │    ├─► Blueprint Workspace
  │    │    ├─► Quantities & Costing
  │    │    ├─► Eco-Sustainable Audit
  │    │    ├─► AI 3D Renders
  │    │    └─► Activity Log
  │    │
  │    └─► Click "Sign Out"
  │         └─► Return to Landing Page
  │
  └─► EXIT
```

## Button States

### Sign In Button (Not Logged In)
```
┌─────────────────┐
│   Sign In       │  ← Normal state (gradient purple)
└─────────────────┘

┌─────────────────┐
│   Sign In       │  ← Hover state (elevated)
└─────────────────┘
```

### Profile Button (Logged In)
```
┌──────────────────────────┐
│ [👤] john ▼              │  ← Normal state
└──────────────────────────┘

┌──────────────────────────┐
│ [👤] john ▼              │  ← Hover state (background lighter)
└──────────────────────────┘
```

## Color Scheme

- **Primary Gradient**: `#667eea` → `#764ba2` (Purple)
- **Background**: Dark mode (`rgba(20, 20, 30, 0.95)`)
- **Text**: White/Light gray
- **Accent**: Light purple shadows
- **Error**: Red (`#ef4444`)
- **Hover**: Slightly lighter backgrounds

## Features Summary

✅ **Already Have an Account Link** - Click to toggle between Sign Up and Sign In
✅ **Google Login** - OAuth button (ready for credentials)
✅ **Facebook Login** - OAuth button (ready for credentials)
✅ **Email Login** - Full form with validation
✅ **Email Signup** - With password confirmation
✅ **User Profile Dropdown** - Shows email, Sign Out option
✅ **Form Validation** - Email format, password requirements
✅ **Error Messages** - Clear feedback on form errors
✅ **Loading States** - Buttons disabled during authentication
✅ **Mobile Responsive** - Works on all device sizes
✅ **Local Storage** - Session persistence

## Responsive Behavior

- **Desktop (> 768px)**: Full buttons with text and icons
- **Tablet (481-768px)**: Compact buttons, dropdown adjusted
- **Mobile (< 480px)**: Vertical layout, optimized spacing

---

This authentication system provides a complete, professional sign-in/sign-out experience for your users!
