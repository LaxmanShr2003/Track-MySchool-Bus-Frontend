# Toast Notification System

A comprehensive toast notification system with multiple types and beautiful design.

## Features

- **Multiple Types**: Success, Error, Warning, Info
- **Auto-dismiss**: Configurable duration (default: 5 seconds)
- **Manual close**: Click the X button to dismiss
- **Dark mode support**: Automatically adapts to theme
- **Smooth animations**: Slide-in from right with staggered timing
- **Responsive design**: Works on all screen sizes
- **Accessible**: Proper ARIA labels and keyboard navigation

## Usage

### Basic Usage

```tsx
import { useToast } from '../contexts/ToastContext';

const MyComponent = () => {
  const { showSuccess, showError, showWarning, showInfo } = useToast();

  const handleSuccess = () => {
    showSuccess('Success!', 'Operation completed successfully.');
  };

  const handleError = () => {
    showError('Error!', 'Something went wrong.');
  };

  const handleWarning = () => {
    showWarning('Warning!', 'Please review your input.');
  };

  const handleInfo = () => {
    showInfo('Info', 'Here is some helpful information.');
  };

  return (
    <div>
      <button onClick={handleSuccess}>Show Success</button>
      <button onClick={handleError}>Show Error</button>
      <button onClick={handleWarning}>Show Warning</button>
      <button onClick={handleInfo}>Show Info</button>
    </div>
  );
};
```

### Advanced Usage

```tsx
const { showToast } = useToast();

// Custom duration (in milliseconds)
showToast('success', 'Custom Duration', 'This will show for 10 seconds', 10000);

// Without message
showSuccess('Simple Success');

// With custom duration
showError('Error Title', 'Error message', 8000);
```

## Toast Types

### Success Toast
- **Color**: Green
- **Icon**: Check Circle
- **Use case**: Successful operations, confirmations

### Error Toast
- **Color**: Red
- **Icon**: X Circle
- **Use case**: Errors, failures, exceptions

### Warning Toast
- **Color**: Yellow/Orange
- **Icon**: Alert Triangle
- **Use case**: Warnings, validation errors, important notices

### Info Toast
- **Color**: Blue
- **Icon**: Info
- **Use case**: Information, tips, general messages

## API Reference

### useToast Hook

Returns an object with the following methods:

- `showToast(type, title, message?, duration?)`: Show a toast with custom type
- `showSuccess(title, message?, duration?)`: Show a success toast
- `showError(title, message?, duration?)`: Show an error toast
- `showWarning(title, message?, duration?)`: Show a warning toast
- `showInfo(title, message?, duration?)`: Show an info toast
- `removeToast(id)`: Remove a specific toast by ID
- `clearToasts()`: Remove all toasts

### Parameters

- `type`: 'success' | 'error' | 'warning' | 'info'
- `title`: string - The main title of the toast
- `message?`: string - Optional detailed message
- `duration?`: number - Duration in milliseconds (default: 5000)

## Setup

1. Wrap your app with `ToastProvider`:

```tsx
import { ToastProvider } from './contexts/ToastContext';
import ToastManager from './components/ToastManager';

function App() {
  return (
    <ToastProvider>
      <YourApp />
      <ToastManager />
    </ToastProvider>
  );
}
```

2. Use the `useToast` hook in your components:

```tsx
import { useToast } from './contexts/ToastContext';

const MyComponent = () => {
  const { showSuccess } = useToast();
  // ... rest of your component
};
```

## Styling

The toast system uses Tailwind CSS classes and automatically adapts to dark mode. The styling includes:

- Rounded corners and shadows
- Color-coded borders and backgrounds
- Hover effects on close button
- Smooth transitions and animations
- Responsive design

## Accessibility

- Proper ARIA labels for screen readers
- Keyboard navigation support
- High contrast colors for visibility
- Clear visual hierarchy

## Examples

### Form Validation
```tsx
const handleSubmit = (formData) => {
  if (!formData.email) {
    showWarning('Missing Email', 'Please enter your email address.');
    return;
  }
  
  if (formData.password.length < 8) {
    showError('Invalid Password', 'Password must be at least 8 characters long.');
    return;
  }
  
  // Submit form
  showSuccess('Form Submitted', 'Your information has been saved successfully.');
};
```

### API Error Handling
```tsx
const fetchData = async () => {
  try {
    const response = await api.get('/data');
    showSuccess('Data Loaded', 'Information retrieved successfully.');
  } catch (error) {
    if (error.code === 'ERR_NETWORK') {
      showError('Connection Error', 'Cannot connect to server. Please check your internet connection.');
    } else {
      showError('API Error', error.response?.data?.message || 'An unexpected error occurred.');
    }
  }
};
```

### User Actions
```tsx
const handleDelete = async (id) => {
  if (window.confirm('Are you sure?')) {
    try {
      await deleteItem(id);
      showSuccess('Item Deleted', 'The item has been permanently removed.');
    } catch (error) {
      showError('Delete Failed', 'Unable to delete item. Please try again.');
    }
  }
};
``` 