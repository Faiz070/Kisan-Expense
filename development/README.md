# ARM Input Expense Tracker

A farmer-focused web application for tracking input expenses, yields, and calculating net profit. Built with plain HTML, Tailwind CSS, and vanilla JavaScript.

## Features

- **Expense Tracking**: Record expenses for fertilizer, seed, fuel, labor, and pesticides
- **Yield Management**: Track crop yields with revenue calculations
- **Profit Analysis**: Calculate net profit by season, field, or crop
- **Analytics & Visualization**: Interactive charts for cost vs yield, expense breakdown, revenue trends, and profit margins
- **Report Export**: Generate and export reports in PDF or Excel (XLSX) format
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Offline Support**: Local storage fallback when API is unavailable

## Tech Stack

- **HTML5**: Semantic markup
- **Tailwind CSS**: Utility-first CSS framework
- **Vanilla JavaScript**: ES6+ modules, no frameworks
- **Vite**: Fast build tool and dev server
- **Chart.js**: Data visualization
- **jsPDF**: PDF generation
- **SheetJS (xlsx)**: Excel file generation

## Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

1. Clone or download this repository
2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the root directory (optional):

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

4. Start the development server:

```bash
npm run dev
```

5. Open your browser to `http://localhost:3000`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Project Structure

```
development/
├── src/
│   ├── index.html          # Main HTML file
│   ├── styles/
│   │   └── main.css        # Tailwind CSS and custom styles
│   └── js/
│       ├── main.js         # Application entry point
│       ├── router.js       # Client-side routing
│       ├── services/
│       │   └── api.js      # API service for backend integration
│       ├── utils/
│       │   ├── toast.js    # Toast notification utility
│       │   ├── storage.js  # Local storage utility
│       │   └── formatters.js # Data formatting utilities
│       └── views/
│           ├── expenses.js # Expenses view
│           ├── yields.js   # Yields view
│           ├── profit.js   # Profit analysis view
│           ├── analytics.js # Analytics and charts view
│           └── reports.js  # Reports export view
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## API Integration

The application is designed to work with a RESTful backend API. Update the `API_BASE_URL` in `src/js/services/api.js` or set it via environment variable.

### Expected API Endpoints

- `GET /api/expenses` - Get expenses (supports query filters)
- `POST /api/expenses` - Create expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense
- `GET /api/yields` - Get yields (supports query filters)
- `POST /api/yields` - Create yield
- `PUT /api/yields/:id` - Update yield
- `DELETE /api/yields/:id` - Delete yield
- `GET /api/profit` - Get profit analysis
- `GET /api/analytics` - Get analytics data
- `GET /api/fields` - Get list of fields
- `GET /api/crops` - Get list of crops
- `GET /api/seasons` - Get list of seasons

### Offline Mode

The application includes local storage fallback. If the API is unavailable, data is stored locally and can be synced when the connection is restored.

## Usage

### Recording Expenses

1. Navigate to the "Expenses" page
2. Click "Add Expense"
3. Fill in the form with expense details (date, type, field, crop, season, quantity, unit, unit price)
4. Save the expense

### Recording Yields

1. Navigate to the "Yields" page
2. Click "Add Yield"
3. Fill in the form with yield details (date, field, crop, season, amount, unit, price per unit)
4. Save the yield

### Analyzing Profit

1. Navigate to the "Net Profit" page
2. Select grouping option (by season, field, or crop)
3. Apply filters if needed
4. Click "Calculate Profit" to see the analysis

### Viewing Analytics

1. Navigate to the "Analytics" page
2. Apply filters to focus on specific data
3. View interactive charts showing:
   - Cost vs Yield scatter plot
   - Expense breakdown by type
   - Revenue trends over time
   - Profit margin by crop

### Generating Reports

1. Navigate to the "Reports" page
2. Select report type (Expenses, Yields, Profit, or Comprehensive)
3. Choose export format (PDF or Excel)
4. Apply filters as needed
5. Click "Generate Report" to download

## Accessibility

The application includes:
- Semantic HTML5 elements
- ARIA labels and roles where appropriate
- Keyboard navigation support
- Focus indicators
- Responsive design for all screen sizes
- High contrast color schemes

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is provided as-is for development purposes.

## Contributing

When contributing, please ensure:
- Code follows ES6+ standards
- Accessibility features are maintained
- Responsive design is preserved
- API integration remains flexible

