# AI-Powered Newsletter Editor

A comprehensive newsletter creation tool that combines a React frontend with a Flask backend, featuring AI-powered content generation and image creation.

## Features

🚀 **AI-Powered Content Generation**
- Multiple newsletter templates (Basic, Problem-Solution, Promotional Offers, Re-engagement)
- Perplexity AI integration for intelligent content creation
- DeepAI integration for automatic image generation

🎨 **Modern Design**
- Montserrat font throughout the application
- #2EA3F2 color scheme for consistent branding
- Responsive design with smooth animations
- Glassmorphism and modern UI elements

📊 **Product Integration**
- Pre-loaded Uptivity product catalog
- Product-specific newsletter generation
- Automated problem identification and solution mapping

💻 **Export & Preview**
- Live HTML preview
- HTML file export
- Mobile-responsive email templates
- Clean, professional layouts

## Quick Start

### Prerequisites
- Node.js (v16 or higher)
- Python (v3.8 or higher)
- pip (Python package installer)

### Installation & Running

1. **Easy Start (Recommended)**
   ```bash
   # Simply double-click the startup script
   ./🚀 Start Newsletter Editor.command
   ```
   
   This will automatically:
   - Install all dependencies
   - Start the backend API server (port 5000)
   - Start the frontend development server (port 3000)
   - Open the application in your browser

2. **Manual Start**
   ```bash
   # Install frontend dependencies
   npm install
   
   # Start backend (in one terminal)
   cd backend
   pip install -r requirements.txt
   python app.py
   
   # Start frontend (in another terminal)
   npm run dev
   ```

## API Configuration

The application includes default API keys for demonstration. For production use, set environment variables:

```bash
export DEEPAI_API_KEY="your_deepai_key_here"
export PERPLEXITY_API_KEY="your_perplexity_key_here"
```

## Project Structure

```
Newsletter-Editor-App/
├── src/                          # Frontend React application
│   ├── components/ui/            # Reusable UI components
│   ├── App.tsx                   # Main application component
│   └── main.tsx                  # Application entry point
├── backend/                      # Flask API server
│   ├── app.py                    # Main Flask application
│   └── requirements.txt          # Python dependencies
├── index.html                    # HTML template
├── package.json                  # Node.js dependencies
└── vite.config.ts               # Vite configuration
```

## Usage Guide

1. **Choose Your Product**: Select from the pre-loaded Uptivity product catalog
2. **Select Template**: Choose from Basic, Problem-Solution, Promotional, or Re-engagement templates
3. **Configure & Generate**: Add custom parameters and let AI generate your content
4. **Preview & Export**: View the live preview and export as HTML

## Technology Stack

**Frontend:**
- React 18 with TypeScript
- Vite for fast development
- Tailwind CSS for styling
- Motion/Framer Motion for animations
- Radix UI for accessible components

**Backend:**
- Flask (Python web framework)
- Perplexity AI API for content generation
- DeepAI API for image generation
- PIL (Python Imaging Library) for image processing

## Development

### Frontend Development
```bash
npm run dev          # Start development server
npm run build        # Build for production
```

### Backend Development
```bash
cd backend
python app.py        # Start Flask development server
```

## Customization

### Colors
The primary color (#2EA3F2) can be customized in:
- `tailwind.config.js` - For Tailwind utilities
- `src/index.css` - For CSS custom properties

### Fonts
Montserrat font is loaded via Google Fonts in `index.html` and applied globally.

### API Endpoints
Backend API endpoints are defined in `backend/app.py` and can be extended as needed.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is proprietary software developed for Uptivity's internal use.

## Support

For technical support or questions, please contact the development team.

---

**Built with ❤️ using React, Flask, and AI technologies**