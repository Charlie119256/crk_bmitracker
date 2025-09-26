# CRK BMI Tracker - Frontend

A modern, responsive frontend for the CRK BMI Tracker application built with Next.js, React, and Tailwind CSS.

## Features

- **Modern UI/UX**: Clean, intuitive interface with 60-30-10 color rule implementation
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Age-Based BMI Tracking**: Supports both children (2-17 years) and adults (18+ years)
- **Interactive Dashboard**: Comprehensive overview of BMI data and trends
- **Real-time Analytics**: Charts and visualizations for BMI trends and patterns
- **Secure Authentication**: JWT-based login and registration system
- **Profile Management**: Update personal information and change passwords
- **Data Visualization**: Interactive charts using Recharts library

## Tech Stack

- **Next.js 15** - React framework with App Router
- **React 19** - UI library
- **Tailwind CSS 4** - Utility-first CSS framework
- **React Hook Form** - Form handling and validation
- **Axios** - HTTP client for API communication
- **Recharts** - Chart library for data visualization
- **Lucide React** - Icon library
- **React Hot Toast** - Toast notifications
- **Date-fns** - Date utility library

## Color Scheme (60-30-10 Rule)

- **60% Primary**: #69945F (Green) - Main brand color
- **30% Secondary**: #212121 (Dark Gray) - Supporting elements
- **10% Accent**: #F4F4F4 (Light Gray) - Highlights and accents

## Installation

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   ```
   http://localhost:3001
   ```

## Project Structure

```
frontend/
├── app/                    # Next.js App Router pages
│   ├── auth/              # Authentication pages
│   │   ├── login/         # Login page
│   │   └── register/      # Registration page
│   ├── bmi/               # BMI-related pages
│   │   ├── calculate/     # BMI calculator
│   │   ├── history/       # BMI history
│   │   └── analytics/     # BMI analytics
│   ├── dashboard/         # Main dashboard
│   ├── profile/           # User profile
│   ├── settings/          # App settings
│   ├── layout.js          # Root layout
│   ├── page.js            # Home page
│   └── globals.css        # Global styles
├── components/            # Reusable components
│   └── Layout/           # Layout components
│       ├── Layout.js     # Main layout wrapper
│       └── Sidebar.js    # Side navigation
├── contexts/             # React contexts
│   └── AuthContext.js    # Authentication context
├── tailwind.config.js    # Tailwind configuration
├── postcss.config.js     # PostCSS configuration
└── package.json          # Dependencies and scripts
```

## Key Components

### Authentication
- **Login Page**: Secure user authentication
- **Register Page**: User registration with validation
- **Auth Context**: Global authentication state management

### Dashboard
- **Overview**: Current BMI status and statistics
- **Recent Records**: Latest BMI measurements
- **Quick Actions**: Easy access to main features

### BMI Calculator
- **Real-time Calculation**: Instant BMI calculation
- **Age-Appropriate Interpretation**: Different categories for children vs adults
- **Health Insights**: Detailed recommendations and health information

### Analytics
- **Trend Charts**: BMI progression over time
- **Category Distribution**: Visual breakdown of BMI categories
- **Statistics**: Comprehensive data analysis

### Profile Management
- **Personal Information**: Update user details
- **Password Change**: Secure password updates
- **Account Settings**: Manage account preferences

## API Integration

The frontend communicates with the backend API through:

- **Base URL**: `http://localhost:3000/api`
- **Authentication**: JWT tokens stored in localStorage
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Loading States**: Visual feedback during API calls

## Responsive Design

- **Mobile First**: Designed for mobile devices first
- **Breakpoints**: 
  - Mobile: < 768px
  - Tablet: 768px - 1024px
  - Desktop: > 1024px
- **Sidebar**: Collapsible on mobile devices
- **Touch Friendly**: Optimized for touch interactions

## Accessibility

- **Keyboard Navigation**: Full keyboard support
- **Screen Reader**: ARIA labels and semantic HTML
- **Color Contrast**: WCAG compliant color combinations
- **Focus Management**: Clear focus indicators

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

## Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Start production server**
   ```bash
   npm start
   ```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Follow the existing code style
2. Use TypeScript for type safety
3. Write meaningful commit messages
4. Test on multiple devices and browsers

## License

This project is licensed under the ISC License.