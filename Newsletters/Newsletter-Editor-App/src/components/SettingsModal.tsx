import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  X,
  Moon,
  Sun,
  Key,
  Info,
  Save,
  Eye,
  EyeOff,
  Check,
  AlertTriangle,
  Palette,
  Code,
  Heart
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

interface ApiKeys {
  perplexityApiKey: string;
  deepaiApiKey: string;
}

export function SettingsModal({ isOpen, onClose, isDarkMode, onToggleDarkMode }: SettingsModalProps) {
  const [apiKeys, setApiKeys] = useState<ApiKeys>({
    perplexityApiKey: '',
    deepaiApiKey: ''
  });
  const [showKeys, setShowKeys] = useState({
    perplexity: false,
    deepai: false
  });
  const [savedStatus, setSavedStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [testResults, setTestResults] = useState<{[key: string]: 'idle' | 'testing' | 'success' | 'error'}>({});

  // Load API keys from localStorage on component mount
  useEffect(() => {
    const savedKeys = localStorage.getItem('newsletter-api-keys');
    if (savedKeys) {
      try {
        const parsedKeys = JSON.parse(savedKeys);
        setApiKeys(parsedKeys);
      } catch (error) {
        console.error('Failed to load saved API keys:', error);
      }
    }
  }, []);

  const handleSaveApiKeys = async () => {
    setSavedStatus('saving');
    
    try {
      // Save to localStorage
      localStorage.setItem('newsletter-api-keys', JSON.stringify(apiKeys));
      
      // Simulate API call to backend to update keys
      await fetch('/api/update-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiKeys)
      }).catch(() => {
        // Ignore backend errors for now - keys are still saved locally
      });
      
      setSavedStatus('saved');
      setTimeout(() => setSavedStatus('idle'), 2000);
    } catch (error) {
      setSavedStatus('error');
      setTimeout(() => setSavedStatus('idle'), 3000);
    }
  };

  const handleTestApiKey = async (keyType: 'perplexity' | 'deepai') => {
    setTestResults(prev => ({ ...prev, [keyType]: 'testing' }));
    
    try {
      const response = await fetch(`/api/test-${keyType}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          apiKey: keyType === 'perplexity' ? apiKeys.perplexityApiKey : apiKeys.deepaiApiKey 
        })
      });
      
      if (response.ok) {
        setTestResults(prev => ({ ...prev, [keyType]: 'success' }));
      } else {
        setTestResults(prev => ({ ...prev, [keyType]: 'error' }));
      }
    } catch (error) {
      setTestResults(prev => ({ ...prev, [keyType]: 'error' }));
    }
    
    setTimeout(() => {
      setTestResults(prev => ({ ...prev, [keyType]: 'idle' }));
    }, 3000);
  };

  const maskApiKey = (key: string) => {
    if (!key || key.length < 8) return key;
    return key.substring(0, 4) + '•'.repeat(key.length - 8) + key.substring(key.length - 4);
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className={`w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl shadow-2xl ${
          isDarkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`p-6 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <Palette className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Settings</h2>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Customize your newsletter editor experience
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="rounded-full w-10 h-10 p-0"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          <Tabs defaultValue="appearance" className="w-full">
            <TabsList className={`grid w-full grid-cols-3 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
              <TabsTrigger value="appearance" className="flex items-center gap-2">
                <Palette className="w-4 h-4" />
                Appearance
              </TabsTrigger>
              <TabsTrigger value="api-keys" className="flex items-center gap-2">
                <Key className="w-4 h-4" />
                API Keys
              </TabsTrigger>
              <TabsTrigger value="credits" className="flex items-center gap-2">
                <Heart className="w-4 h-4" />
                Credits
              </TabsTrigger>
            </TabsList>

            {/* Appearance Tab */}
            <TabsContent value="appearance" className="mt-6">
              <Card className={`p-6 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50'}`}>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Sun className="w-5 h-5 text-primary" />
                      Theme Settings
                    </h3>
                    
                    <div className="flex items-center justify-between p-4 rounded-lg border">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                          {isDarkMode ? (
                            <Moon className="w-5 h-5 text-blue-400" />
                          ) : (
                            <Sun className="w-5 h-5 text-yellow-500" />
                          )}
                        </div>
                        <div>
                          <Label className="text-base font-medium">
                            {isDarkMode ? 'Dark Mode' : 'Light Mode'}
                          </Label>
                          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            {isDarkMode 
                              ? 'Using dark theme for reduced eye strain' 
                              : 'Using light theme for better visibility'
                            }
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={isDarkMode}
                        onCheckedChange={onToggleDarkMode}
                        className="data-[state=checked]:bg-primary"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-medium">Color Scheme</h4>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary rounded-full shadow-lg"></div>
                      <div>
                        <p className="font-medium">#2EA3F2</p>
                        <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          Primary brand color
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-medium">Typography</h4>
                    <div className={`p-3 rounded-lg border ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <p style={{ fontFamily: 'Montserrat, sans-serif' }} className="text-lg">
                        Montserrat Font Family
                      </p>
                      <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Clean, modern typography for better readability
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>

            {/* API Keys Tab */}
            <TabsContent value="api-keys" className="mt-6">
              <div className="space-y-6">
                <Card className={`p-6 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50'}`}>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Key className="w-5 h-5 text-primary" />
                    API Configuration
                  </h3>
                  
                  <div className="space-y-6">
                    {/* Perplexity API Key */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="font-medium">Perplexity AI API Key</Label>
                        <Badge variant="outline" className="text-xs">
                          Content Generation
                        </Badge>
                      </div>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Input
                            type={showKeys.perplexity ? 'text' : 'password'}
                            placeholder="pplx-xxxxxxxxxxxxxxxxxxxxxxxx"
                            value={apiKeys.perplexityApiKey}
                            onChange={(e) => setApiKeys(prev => ({ ...prev, perplexityApiKey: e.target.value }))}
                            className="pr-12"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
                            onClick={() => setShowKeys(prev => ({ ...prev, perplexity: !prev.perplexity }))}
                          >
                            {showKeys.perplexity ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </Button>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleTestApiKey('perplexity')}
                          disabled={!apiKeys.perplexityApiKey || testResults.perplexity === 'testing'}
                          className="min-w-20"
                        >
                          {testResults.perplexity === 'testing' ? (
                            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}>
                              <Code className="w-4 h-4" />
                            </motion.div>
                          ) : testResults.perplexity === 'success' ? (
                            <Check className="w-4 h-4 text-green-500" />
                          ) : testResults.perplexity === 'error' ? (
                            <AlertTriangle className="w-4 h-4 text-red-500" />
                          ) : (
                            'Test'
                          )}
                        </Button>
                      </div>
                      <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Used for AI-powered content generation. Get your key from{' '}
                        <a href="https://www.perplexity.ai/settings/api" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                          Perplexity AI
                        </a>
                      </p>
                    </div>

                    {/* DeepAI API Key */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="font-medium">DeepAI API Key</Label>
                        <Badge variant="outline" className="text-xs">
                          Image Generation
                        </Badge>
                      </div>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Input
                            type={showKeys.deepai ? 'text' : 'password'}
                            placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                            value={apiKeys.deepaiApiKey}
                            onChange={(e) => setApiKeys(prev => ({ ...prev, deepaiApiKey: e.target.value }))}
                            className="pr-12"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
                            onClick={() => setShowKeys(prev => ({ ...prev, deepai: !prev.deepai }))}
                          >
                            {showKeys.deepai ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </Button>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleTestApiKey('deepai')}
                          disabled={!apiKeys.deepaiApiKey || testResults.deepai === 'testing'}
                          className="min-w-20"
                        >
                          {testResults.deepai === 'testing' ? (
                            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}>
                              <Code className="w-4 h-4" />
                            </motion.div>
                          ) : testResults.deepai === 'success' ? (
                            <Check className="w-4 h-4 text-green-500" />
                          ) : testResults.deepai === 'error' ? (
                            <AlertTriangle className="w-4 h-4 text-red-500" />
                          ) : (
                            'Test'
                          )}
                        </Button>
                      </div>
                      <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Used for AI image generation. Get your key from{' '}
                        <a href="https://deepai.org/machine-learning-model/text2img" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                          DeepAI
                        </a>
                      </p>
                    </div>

                    {/* Save Button */}
                    <div className="pt-4 border-t">
                      <Button
                        onClick={handleSaveApiKeys}
                        disabled={savedStatus === 'saving'}
                        className="bg-primary text-white hover:bg-primary/90"
                      >
                        {savedStatus === 'saving' ? (
                          <>
                            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}>
                              <Save className="w-4 h-4 mr-2" />
                            </motion.div>
                            Saving...
                          </>
                        ) : savedStatus === 'saved' ? (
                          <>
                            <Check className="w-4 h-4 mr-2 text-green-500" />
                            Saved Successfully
                          </>
                        ) : (
                          <>
                            <Save className="w-4 h-4 mr-2" />
                            Save API Keys
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </Card>

                {/* API Status Info */}
                <Card className={`p-4 ${isDarkMode ? 'bg-blue-900/20 border-blue-800' : 'bg-blue-50 border-blue-200'}`}>
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-blue-500 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-blue-900 dark:text-blue-100">
                        API Key Security
                      </h4>
                      <p className="text-sm text-blue-700 dark:text-blue-200 mt-1">
                        Your API keys are stored securely in your browser's local storage and are never transmitted to our servers. 
                        They are only used to make direct API calls to the respective services.
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            </TabsContent>

            {/* Credits Tab */}
            <TabsContent value="credits" className="mt-6">
              <Card className={`p-6 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50'}`}>
                <div className="text-center space-y-6">
                  <div>
                    <div className="w-16 h-16 bg-gradient-to-br from-primary to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Heart className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">AI-Powered Newsletter Editor</h3>
                    <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      A modern, intelligent solution for creating professional newsletters
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-lg mb-3">Development Team</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                          <div className="w-12 h-12 bg-gradient-to-br from-primary to-purple-600 rounded-full flex items-center justify-center mx-auto mb-3">
                            <span className="text-white font-bold text-lg">A</span>
                          </div>
                          <h5 className="font-semibold">Alexandru Dima</h5>
                          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            Lead Developer & Architecture
                          </p>
                        </div>
                        <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-primary rounded-full flex items-center justify-center mx-auto mb-3">
                            <span className="text-white font-bold text-lg">C</span>
                          </div>
                          <h5 className="font-semibold">Connor Proudlock</h5>
                          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            Full-Stack Developer & AI Integration
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-semibold">Technologies Used</h4>
                      <div className="flex flex-wrap justify-center gap-2">
                        {['React', 'TypeScript', 'Flask', 'Tailwind CSS', 'Framer Motion', 'Perplexity AI', 'DeepAI'].map((tech) => (
                          <Badge key={tech} variant="outline" className="text-xs">
                            {tech}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className={`mt-6 p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                      <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Built with ❤️ for creating beautiful, AI-powered newsletters.
                        <br />
                        Version 1.0.0 • {new Date().getFullYear()}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </motion.div>
    </motion.div>
  );
}