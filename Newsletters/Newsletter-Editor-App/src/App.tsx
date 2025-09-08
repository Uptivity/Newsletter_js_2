import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from './contexts/ThemeContext';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Card } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { Separator } from './components/ui/separator';
import { Textarea } from './components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { ApiStatusMonitor } from './components/ApiStatusMonitor';
import { SettingsModal } from './components/SettingsModal';
import { NewsletterEditor } from './components/NewsletterEditor';
import { 
  Search, 
  Filter, 
  Check, 
  ArrowRight, 
  ArrowLeft,
  Sparkles, 
  Image as ImageIcon, 
  RefreshCw,
  Code,
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  Zap,
  Package,
  Palette,
  Wand2,
  Bot,
  Download,
  FileText,
  Mail,
  Settings,
  Activity,
  Edit
} from 'lucide-react';

// API Service
const API_BASE = (import.meta as any)?.env?.VITE_API_BASE
  || (typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'http://localhost:5000/api'
    : '/api');

const apiService = {
  async getProducts() {
    const response = await fetch(`${API_BASE}/products`);
    if (!response.ok) throw new Error('Failed to fetch products');
    return response.json();
  },

  async getProduct(productName: string) {
    const response = await fetch(`${API_BASE}/products/${productName}`);
    if (!response.ok) throw new Error('Failed to fetch product');
    return response.json();
  },

  async generateBasicNewsletter(data: any) {
    const response = await fetch(`${API_BASE}/newsletter/basic`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to generate newsletter');
    return response.json();
  },

  async generateProblemSolutionNewsletter(data: any) {
    const response = await fetch(`${API_BASE}/newsletter/problem-solution`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to generate newsletter');
    return response.json();
  },

  async generateOfferNewsletter(data: any) {
    const response = await fetch(`${API_BASE}/newsletter/offer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to generate newsletter');
    return response.json();
  },

  async generateReEngagementNewsletter(data: any) {
    const response = await fetch(`${API_BASE}/newsletter/re-engagement`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to generate newsletter');
    return response.json();
  },

  async generateImage(prompt: string) {
    const response = await fetch(`${API_BASE}/generate-image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });
    if (!response.ok) throw new Error('Failed to generate image');
    return response.json();
  }
};

// Types
interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  endpoint: string;
}

interface GeneratedNewsletter {
  title?: string;
  blurb?: string;
  newsletter_content?: string;
  image?: any;
  product?: string;
  problem?: string;
  discount_percent?: number;
}

// Available Newsletter Templates
const templates: Template[] = [
  {
    id: 'basic',
    name: 'Basic Newsletter',
    description: 'Simple newsletter with title, content and image',
    category: 'General',
    endpoint: 'basic'
  },
  {
    id: 'problem-solution',
    name: 'Problem & Solution',
    description: 'Highlight business problems and your product solutions',
    category: 'Business',
    endpoint: 'problem-solution'
  },
  {
    id: 'promotional-offer',
    name: 'Promotional Offer',
    description: 'Marketing newsletter with discount offers',
    category: 'Marketing',
    endpoint: 'offer'
  },
  {
    id: 're-engagement',
    name: 'Re-engagement',
    description: 'Win back inactive customers with friendly messages',
    category: 'Retention',
    endpoint: 're-engagement'
  }
];

export default function App() {
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [newsletterData, setNewsletterData] = useState<any>({});
  const [generatedNewsletter, setGeneratedNewsletter] = useState<GeneratedNewsletter | null>(null);
  const [processingStatus, setProcessingStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [htmlCode, setHtmlCode] = useState('');
  const [availableProducts, setAvailableProducts] = useState<string[]>([]);
  const [productDetails, setProductDetails] = useState<any>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [showApiStatus, setShowApiStatus] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showNewsletterEditor, setShowNewsletterEditor] = useState(false);
  const [editorInitialData, setEditorInitialData] = useState<any>(null);
  const [wordCount, setWordCount] = useState<number>(150);

  // Load products on component mount
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await apiService.getProducts();
      setAvailableProducts(response.products || []);
      
      // Load details for each product
      const details: any = {};
      for (const productName of response.products || []) {
        try {
          const productInfo = await apiService.getProduct(productName);
          details[productName] = productInfo;
        } catch (error) {
          console.error(`Failed to load product ${productName}:`, error);
        }
      }
      setProductDetails(details);
    } catch (error) {
      console.error('Failed to load products:', error);
    }
  };

  // Filter products based on search
  const filteredProducts = availableProducts.filter(productName => {
    const product = productDetails[productName];
    if (!product) return false;
    
    const searchTerm = searchQuery.toLowerCase();
    return product.name.toLowerCase().includes(searchTerm) ||
           product.description.toLowerCase().includes(searchTerm);
  });

  // Generate newsletter based on selected template
  const handleGenerateNewsletter = async () => {
    setProcessingStatus('processing');
    
    try {
      const template = templates.find(t => t.id === selectedTemplate);
      if (!template) throw new Error('Invalid template');

      let result;
      
      switch (template.endpoint) {
        case 'basic':
          result = await apiService.generateBasicNewsletter({
            topic: newsletterData.topic || `Product information about ${selectedProduct}`,
            image_prompt: newsletterData.imagePrompt || `Modern newsletter image for ${selectedProduct}`,
            word_count: wordCount
          });
          break;
        case 'problem-solution':
          result = await apiService.generateProblemSolutionNewsletter({
            product: selectedProduct,
            problem: newsletterData.customProblem,
            word_count: wordCount
          });
          break;
        case 'offer':
          result = await apiService.generateOfferNewsletter({
            product: selectedProduct,
            discount: newsletterData.discount || 20,
            word_count: wordCount
          });
          break;
        case 're-engagement':
          result = await apiService.generateReEngagementNewsletter({
            product: selectedProduct,
            word_count: wordCount
          });
          break;
        default:
          throw new Error('Unknown template type');
      }

      setGeneratedNewsletter(result);
      generateHtmlPreview(result);
      setProcessingStatus('success');
    } catch (error) {
      console.error('Newsletter generation failed:', error);
      setProcessingStatus('error');
    }
  };

  // Convert AI-generated newsletter to editable blocks
  const convertToEditableBlocks = (newsletter: GeneratedNewsletter) => {
    const blocks = [];
    const timestamp = Date.now();

    // Add title block if available
    if (newsletter.title) {
      blocks.push({
        id: `${timestamp}-title`,
        type: 'text',
        content: `# ${newsletter.title}`,
        title: 'Newsletter Title'
      });
    }

    // Add image block if available
    if (newsletter.image?.image_url) {
      blocks.push({
        id: `${timestamp}-image`,
        type: 'image',
        content: newsletter.image.image_url,
        title: 'Generated Image'
      });
    }

    // Add main content
    if (newsletter.newsletter_content) {
      blocks.push({
        id: `${timestamp}-content`,
        type: 'text',
        content: newsletter.newsletter_content,
        title: 'Main Content'
      });
    }

    // Add blurb if available (for basic newsletters)
    if (newsletter.blurb && newsletter.blurb !== newsletter.newsletter_content) {
      blocks.push({
        id: `${timestamp}-blurb`,
        type: 'text',
        content: newsletter.blurb,
        title: 'Newsletter Blurb'
      });
    }

    // Add problem description if available
    if (newsletter.problem) {
      blocks.push({
        id: `${timestamp}-problem`,
        type: 'text',
        content: `## The Challenge\n\n${newsletter.problem}`,
        title: 'Problem Description'
      });
    }

    // Add discount info if available
    if (newsletter.discount_percent) {
      blocks.push({
        id: `${timestamp}-discount`,
        type: 'text',
        content: `## Special Offer: ${newsletter.discount_percent}% Off!\n\nTake advantage of our limited-time discount.`,
        title: 'Discount Information'
      });
    }

    // Add CTA button
    const productUrl = newsletter.product && productDetails[newsletter.product] 
      ? productDetails[newsletter.product].url 
      : 'https://uptivity.co.uk';
    
    let buttonText = 'Learn More';
    if (newsletter.discount_percent) {
      buttonText = `Get ${newsletter.discount_percent}% Off Now`;
    } else if (newsletter.product) {
      buttonText = `Explore ${newsletter.product}`;
    }

    blocks.push({
      id: `${timestamp}-button`,
      type: 'button',
      content: buttonText,
      title: 'Call to Action',
      url: productUrl
    });

    // Add divider
    blocks.push({
      id: `${timestamp}-divider`,
      type: 'divider',
      content: '',
      title: 'Section Divider'
    });

    return blocks;
  };

  const openNewsletterInEditor = (newsletter: GeneratedNewsletter) => {
    const blocks = convertToEditableBlocks(newsletter);
    const title = newsletter.title || `Newsletter - ${selectedProduct || 'Custom'}`;
    
    setEditorInitialData({
      title: title,
      blocks: blocks
    });
    setShowNewsletterEditor(true);
  };

  // Generate HTML preview
  const generateHtmlPreview = (newsletter: GeneratedNewsletter) => {
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${newsletter.title || 'Newsletter'}</title>
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body { 
            font-family: 'Montserrat', sans-serif; 
            margin: 0; 
            padding: 20px; 
            background: linear-gradient(135deg, #f0f9ff, #e0f2fe); 
        }
        .container { 
            max-width: 600px; 
            margin: 0 auto; 
        }
        .header { 
            background: linear-gradient(135deg, #2EA3F2, #1e88e5); 
            color: white; 
            padding: 40px 20px; 
            text-align: center; 
            border-radius: 16px; 
            box-shadow: 0 8px 32px rgba(46, 163, 242, 0.3); 
        }
        .content { 
            background: white; 
            padding: 30px; 
            border-radius: 16px; 
            margin: 20px 0; 
            box-shadow: 0 8px 24px rgba(0,0,0,0.08); 
            border: 1px solid rgba(46, 163, 242, 0.1); 
            line-height: 1.6;
            white-space: pre-line;
        }
        .cta { 
            background: linear-gradient(135deg, #2EA3F2, #1976d2); 
            color: white; 
            padding: 15px 30px; 
            border: none; 
            border-radius: 12px; 
            font-size: 16px; 
            font-weight: 600; 
            cursor: pointer; 
            transition: all 0.3s ease; 
            font-family: 'Montserrat', sans-serif; 
            text-decoration: none;
            display: inline-block;
        }
        .cta:hover { 
            transform: translateY(-2px); 
            box-shadow: 0 8px 25px rgba(46, 163, 242, 0.4); 
        }
        .newsletter-image {
            width: 100%;
            max-width: 100%;
            height: auto;
            border-radius: 12px;
            margin: 20px 0;
            box-shadow: 0 4px 16px rgba(0,0,0,0.1);
        }
        h1, h2, h3 { 
            font-family: 'Montserrat', sans-serif; 
            color: #2EA3F2;
        }
        .product-info {
            background: rgba(46, 163, 242, 0.05);
            padding: 20px;
            border-radius: 12px;
            border-left: 4px solid #2EA3F2;
            margin: 20px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 style="margin: 0; font-weight: 700;">${newsletter.title || 'Newsletter'}</h1>
            ${newsletter.product ? `<p style="margin: 10px 0 0 0; opacity: 0.9; font-weight: 500;">Featuring ${newsletter.product}</p>` : ''}
        </div>
        
        ${newsletter.image?.image_url ? `
        <div style="text-align: center; margin: 20px 0;">
            <img src="${newsletter.image.image_url}" alt="Newsletter Image" class="newsletter-image" />
        </div>
        ` : ''}
        
        <div class="content">
            ${newsletter.blurb ? `<p style="font-size: 18px; font-weight: 500; margin-bottom: 20px;">${newsletter.blurb}</p>` : ''}
            ${newsletter.newsletter_content ? newsletter.newsletter_content : ''}
        </div>
        
        ${newsletter.product && productDetails[newsletter.product] ? `
        <div class="product-info">
            <h3 style="margin-top: 0; color: #2EA3F2;">Learn More About ${newsletter.product}</h3>
            <p style="margin-bottom: 15px;">${productDetails[newsletter.product].description.slice(0, 200)}...</p>
            <a href="${productDetails[newsletter.product].url}" class="cta">Explore ${newsletter.product}</a>
        </div>
        ` : ''}
    </div>
</body>
</html>`;
    
    setHtmlCode(html);
  };

  const canProceedToNext = () => {
    switch (currentStep) {
      case 1: return selectedProduct !== '';
      case 2: return selectedTemplate !== '';
      case 3: return true;
      case 4: return true;
      default: return false;
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 1: return 'Choose Your Product';
      case 2: return 'Select Template';
      case 3: return 'Configure & Generate';
      case 4: return 'Preview & Export';
      default: return '';
    }
  };

  const downloadHTML = () => {
    if (!htmlCode) return;
    
    const blob = new Blob([htmlCode], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `newsletter-${Date.now()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Search */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 rounded-xl border-gray-200 font-medium"
                />
              </div>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((productName) => {
                const product = productDetails[productName];
                if (!product) return null;

                const isSelected = selectedProduct === productName;

                return (
                  <motion.div
                    key={productName}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Card 
                      className={`p-6 cursor-pointer transition-all duration-300 rounded-xl relative overflow-hidden ${
                        isSelected 
                          ? 'ring-2 ring-primary shadow-xl bg-primary/5' 
                          : 'hover:shadow-md border-gray-200'
                      }`}
                      onClick={() => setSelectedProduct(productName)}
                    >
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute top-4 right-4 w-6 h-6 bg-primary rounded-full flex items-center justify-center"
                        >
                          <Check className="w-4 h-4 text-white" />
                        </motion.div>
                      )}
                      
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                          <Package className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {product.name}
                          </h3>
                          <Badge variant="outline" className="text-xs font-medium">
                            Uptivity Product
                          </Badge>
                        </div>
                      </div>
                      
                      <p className="text-xs text-gray-500 line-clamp-3">
                        {product.description}
                      </p>
                      
                      <Button 
                        size="sm" 
                        className={`w-full mt-4 rounded-lg font-semibold transition-all duration-300 ${
                          isSelected 
                            ? 'bg-primary text-white shadow-lg hover:shadow-xl' 
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {isSelected ? 'Selected' : 'Select Product'}
                      </Button>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        );

      case 2:
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="text-center">
              <p className="text-gray-600 font-medium">
                Choose a newsletter template for {selectedProduct}
              </p>
            </div>

            {/* Templates Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {templates.map((template) => {
                const isSelected = selectedTemplate === template.id;

                return (
                  <motion.div
                    key={template.id}
                    whileHover={{ scale: 1.02, y: -5 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Card 
                      className={`cursor-pointer transition-all duration-300 rounded-xl overflow-hidden p-6 ${
                        isSelected 
                          ? 'ring-2 ring-primary shadow-lg bg-primary/5' 
                          : 'hover:shadow-md border-gray-200'
                      }`}
                      onClick={() => setSelectedTemplate(template.id)}
                    >
                      <div className="relative">
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute top-0 right-0 w-6 h-6 bg-primary rounded-full flex items-center justify-center"
                          >
                            <Check className="w-4 h-4 text-white" />
                          </motion.div>
                        )}
                        
                        <div className="mb-4">
                          <Badge className="bg-primary/10 text-primary text-xs font-medium mb-2">
                            {template.category}
                          </Badge>
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">
                          {template.name}
                        </h3>
                        <p className="text-sm text-gray-600 mb-4">
                          {template.description}
                        </p>
                        
                        <Button 
                          size="sm" 
                          className={`w-full rounded-lg font-semibold transition-all duration-300 ${
                            isSelected 
                              ? 'bg-primary text-white shadow-lg hover:shadow-xl' 
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {isSelected ? 'Selected' : 'Choose Template'}
                        </Button>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        );

      case 3:
        const template = templates.find(t => t.id === selectedTemplate);
        
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card className="p-6 rounded-xl">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Bot className="w-5 h-5 text-primary" />
                Configure {template?.name}
              </h3>
              
              <div className="space-y-4">
                {/* Word Count Setting - Shows for all templates */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Content Length (words)
                  </label>
                  <div className="flex items-center gap-4">
                    <Input
                      type="number"
                      min="50"
                      max="1000"
                      placeholder="150"
                      value={wordCount}
                      onChange={(e) => setWordCount(parseInt(e.target.value) || 150)}
                      className="w-24"
                    />
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setWordCount(100)}
                        className={wordCount === 100 ? "bg-primary text-white" : ""}
                      >
                        Short (100)
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setWordCount(200)}
                        className={wordCount === 200 ? "bg-primary text-white" : ""}
                      >
                        Medium (200)
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setWordCount(300)}
                        className={wordCount === 300 ? "bg-primary text-white" : ""}
                      >
                        Long (300)
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Choose how detailed you want your newsletter content to be
                  </p>
                </div>

                {/* Basic Newsletter Configuration */}
                {selectedTemplate === 'basic' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Newsletter Topic
                      </label>
                      <Input
                        placeholder="Enter the main topic for your newsletter..."
                        value={newsletterData.topic || ''}
                        onChange={(e) => setNewsletterData({ ...newsletterData, topic: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Image Prompt (Optional)
                      </label>
                      <Textarea
                        placeholder="Describe the image you want to generate..."
                        value={newsletterData.imagePrompt || ''}
                        onChange={(e) => setNewsletterData({ ...newsletterData, imagePrompt: e.target.value })}
                      />
                    </div>
                  </>
                )}

                {/* Problem Solution Configuration */}
                {selectedTemplate === 'problem-solution' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Custom Problem (Optional)
                    </label>
                    <Textarea
                      placeholder="Describe a specific problem your product solves, or leave empty to auto-generate..."
                      value={newsletterData.customProblem || ''}
                      onChange={(e) => setNewsletterData({ ...newsletterData, customProblem: e.target.value })}
                    />
                  </div>
                )}

                {/* Offer Newsletter Configuration */}
                {selectedTemplate === 'promotional-offer' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Discount Percentage
                    </label>
                    <Input
                      type="number"
                      placeholder="Enter discount percentage (e.g., 20)"
                      value={newsletterData.discount || ''}
                      onChange={(e) => setNewsletterData({ ...newsletterData, discount: parseInt(e.target.value) || 20 })}
                    />
                  </div>
                )}

                {/* Re-engagement doesn't need additional configuration */}
                {selectedTemplate === 're-engagement' && (
                  <div className="text-center py-4">
                    <p className="text-gray-600">
                      This template will automatically generate a friendly re-engagement message for {selectedProduct}.
                    </p>
                  </div>
                )}
                
                <Button 
                  onClick={handleGenerateNewsletter}
                  disabled={processingStatus === 'processing'}
                  className="w-full bg-primary text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 rounded-lg"
                >
                  {processingStatus === 'processing' ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Generating Newsletter...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate Newsletter
                    </>
                  )}
                </Button>
                
                {/* Status Indicator */}
                <div className="mt-4 flex items-center gap-2">
                  {processingStatus === 'idle' && (
                    <div className="flex items-center text-gray-500">
                      <Clock className="w-4 h-4 mr-2" />
                      <span className="font-medium">Ready to generate</span>
                    </div>
                  )}
                  {processingStatus === 'processing' && (
                    <div className="flex items-center text-primary">
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      <span className="font-medium">Generating with AI...</span>
                    </div>
                  )}
                  {processingStatus === 'success' && (
                    <div className="flex items-center text-green-500">
                      <CheckCircle className="w-4 h-4 mr-2" />
                      <span className="font-medium">Newsletter generated successfully!</span>
                    </div>
                  )}
                  {processingStatus === 'error' && (
                    <div className="flex items-center text-red-500">
                      <XCircle className="w-4 h-4 mr-2" />
                      <span className="font-medium">Generation failed. Please try again.</span>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        );

      case 4:
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Export Options */}
            <Card className="p-6 rounded-xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-900">Export Options</h3>
                  <p className="text-gray-600 font-medium">Download your newsletter in various formats</p>
                </div>
                
                <div className="flex gap-2">
                  {generatedNewsletter && (
                    <Button 
                      onClick={() => openNewsletterInEditor(generatedNewsletter)}
                      className="rounded-lg font-semibold bg-primary text-white hover:bg-primary/90"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Newsletter
                    </Button>
                  )}
                  
                  <Button 
                    onClick={downloadHTML}
                    disabled={!htmlCode}
                    variant="outline"
                    className="rounded-lg font-semibold border-primary text-primary hover:bg-primary hover:text-white"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    HTML
                  </Button>
                </div>
              </div>
            </Card>

            {/* Preview */}
            {htmlCode && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Code Preview */}
                <Card className="p-6 rounded-xl">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Code className="w-5 h-5 text-gray-600" />
                    Generated HTML
                  </h3>
                  
                  <div className="bg-gray-900 rounded-lg p-4 h-96 overflow-auto">
                    <pre className="text-sm text-gray-300 whitespace-pre-wrap font-mono">
                      <code>{htmlCode}</code>
                    </pre>
                  </div>
                </Card>

                {/* Live Preview */}
                <Card className="p-6 rounded-xl">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Eye className="w-5 h-5 text-primary" />
                    Live Preview
                  </h3>
                  
                  <div className="border rounded-lg h-96 overflow-auto bg-white">
                    <iframe 
                      srcDoc={htmlCode}
                      className="w-full h-full"
                      title="Newsletter Preview"
                    />
                  </div>
                </Card>
              </div>
            )}
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div 
      className={`min-h-screen transition-colors duration-300 ${
        isDarkMode ? 'dark bg-gray-900' : 'bg-gradient-to-br from-blue-50 via-white to-blue-50'
      }`}
    >
      {/* Header */}
      <div className={`${
        isDarkMode 
          ? 'bg-gray-800/90 border-gray-700' 
          : 'bg-white/80 border-gray-100'
      } backdrop-blur-xl border-b sticky top-0 z-50 transition-colors duration-300`}>
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">U</span>
              </div>
              <div>
                <h1 className={`font-bold text-xl ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  AI-Powered Newsletter Editor
                </h1>
                <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  Step {currentStep} of 4 - {getStepTitle()}
                </p>
              </div>
            </div>
            
            {/* API Status & Progress Indicator */}
            <div className="flex items-center gap-4">
              {/* Newsletter Editor Button */}
              <Button
                onClick={() => setShowNewsletterEditor(true)}
                size="sm"
                className="bg-primary text-white font-medium shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-2"
              >
                <Edit className="w-4 h-4" />
                Newsletter Editor
              </Button>

              {/* API Status Monitor */}
              <div className="flex items-center gap-2">
                <ApiStatusMonitor showDetails={false} />
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowApiStatus(!showApiStatus)}
                    className="border-primary text-primary hover:bg-primary hover:text-white"
                    title="API Status"
                  >
                    <Activity className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSettings(true)}
                    className="border-primary text-primary hover:bg-primary hover:text-white"
                    title="Settings"
                  >
                    <Settings className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              
              {/* Progress Indicator */}
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      step <= currentStep 
                        ? 'bg-primary shadow-lg' 
                        : 'bg-gray-200'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* API Status Details Panel */}
      {showApiStatus && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-white border-b border-gray-200"
        >
          <div className="max-w-6xl mx-auto px-6 py-4">
            <ApiStatusMonitor showDetails={true} />
          </div>
        </motion.div>
      )}

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {renderStepContent()}
        </motion.div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
            disabled={currentStep === 1}
            className="rounded-xl px-6 font-semibold border-primary text-primary hover:bg-primary hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>

          <div className="text-center text-sm text-gray-500 font-medium">
            Step {currentStep} of 4
          </div>

          <Button
            onClick={() => {
              if (currentStep === 3 && processingStatus === 'success') {
                setCurrentStep(4);
              } else if (currentStep < 4 && canProceedToNext()) {
                setCurrentStep(currentStep + 1);
              }
            }}
            disabled={!canProceedToNext() || (currentStep === 3 && processingStatus !== 'success')}
            className="rounded-xl px-6 bg-primary text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
          >
            {currentStep === 4 ? 'Complete' : 'Next'}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
      />

      {/* Newsletter Editor */}
      <NewsletterEditor
        isOpen={showNewsletterEditor}
        onClose={() => {
          setShowNewsletterEditor(false);
          setEditorInitialData(null); // Clear initial data when closing
        }}
        onSave={(newsletter) => {
          console.log('Newsletter saved:', newsletter);
        }}
        initialData={editorInitialData}
      />
    </div>
  );
}
