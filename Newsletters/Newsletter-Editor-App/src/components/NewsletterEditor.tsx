import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { 
  Plus, 
  Type, 
  MousePointer, 
  Minus, 
  Image as ImageIcon, 
  Sparkles, 
  Trash2,
  Edit,
  Save,
  Download,
  Eye,
  X,
  Upload,
  Link
} from 'lucide-react';

interface Block {
  id: string;
  type: 'text' | 'button' | 'image' | 'divider';
  content: string;
  title: string;
  url?: string;
  style?: string;
}

interface NewsletterEditorProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (newsletter: { title: string; blocks: Block[] }) => void;
  initialData?: {
    id?: string;
    title: string;
    blocks: Block[];
  };
}

// API Service for newsletter operations
const API_BASE = (import.meta as any)?.env?.VITE_API_BASE
  || (typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'http://localhost:5000/api'
    : '/api');

const newsletterApi = {
  async createNewsletter(title: string, blocks: Block[]) {
    const response = await fetch(`${API_BASE}/newsletter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, blocks })
    });
    if (!response.ok) throw new Error('Failed to create newsletter');
    return response.json();
  },

  async updateNewsletter(id: string, title: string, blocks: Block[]) {
    const response = await fetch(`${API_BASE}/newsletter/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, blocks })
    });
    if (!response.ok) throw new Error('Failed to update newsletter');
    return response.json();
  },

  async exportNewsletter(id: string) {
    const response = await fetch(`${API_BASE}/newsletter/${id}/export`);
    if (!response.ok) throw new Error('Failed to export newsletter');
    return response.json();
  },

  async listNewsletters() {
    const response = await fetch(`${API_BASE}/newsletters`);
    if (!response.ok) throw new Error('Failed to list newsletters');
    return response.json();
  },

  async deleteNewsletter(id: string) {
    const response = await fetch(`${API_BASE}/newsletter/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Failed to delete newsletter');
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

export function NewsletterEditor({ isOpen, onClose, onSave, initialData }: NewsletterEditorProps) {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [newsletterTitle, setNewsletterTitle] = useState('Custom Newsletter');
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedNewsletters, setSavedNewsletters] = useState<any[]>([]);
  const [showSavedNewsletters, setShowSavedNewsletters] = useState(false);
  const [currentNewsletterId, setCurrentNewsletterId] = useState<string | null>(null);

  // Initialize with initial data or a basic text block
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setNewsletterTitle(initialData.title);
        setBlocks(initialData.blocks);
        setCurrentNewsletterId(initialData.id || null);
      } else if (blocks.length === 0) {
        setNewsletterTitle('Custom Newsletter');
        setCurrentNewsletterId(null);
        addBlock('text');
      }
    } else {
      // Reset state when closed
      setBlocks([]);
      setNewsletterTitle('Custom Newsletter');
      setCurrentNewsletterId(null);
      setSelectedBlock(null);
    }
  }, [isOpen, initialData]);

  // Load saved newsletters
  useEffect(() => {
    if (isOpen) {
      loadSavedNewsletters();
    }
  }, [isOpen]);

  const loadSavedNewsletters = async () => {
    try {
      const result = await newsletterApi.listNewsletters();
      setSavedNewsletters(result.newsletters || []);
    } catch (error) {
      console.error('Failed to load newsletters:', error);
    }
  };

  const addBlock = (type: Block['type']) => {
    const newBlock: Block = {
      id: Date.now().toString(),
      type,
      content: type === 'text' ? 'Click to edit text...' : 
               type === 'button' ? 'Click me' : 
               type === 'image' ? '' : '',
      title: type === 'text' ? 'New Text Block' : 
             type === 'button' ? 'New Button' : 
             type === 'image' ? 'New Image' : 'Divider',
      url: type === 'button' ? '#' : undefined
    };
    
    setBlocks([...blocks, newBlock]);
    setSelectedBlock(newBlock.id);
  };

  const removeBlock = (id: string) => {
    setBlocks(blocks.filter(block => block.id !== id));
    if (selectedBlock === id) {
      setSelectedBlock(null);
    }
  };

  const updateBlock = (id: string, updates: Partial<Block>) => {
    setBlocks(blocks.map(block => 
      block.id === id ? { ...block, ...updates } : block
    ));
  };

  const moveBlock = (id: string, direction: 'up' | 'down') => {
    const currentIndex = blocks.findIndex(block => block.id === id);
    if ((direction === 'up' && currentIndex > 0) || 
        (direction === 'down' && currentIndex < blocks.length - 1)) {
      const newBlocks = [...blocks];
      const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
      [newBlocks[currentIndex], newBlocks[targetIndex]] = [newBlocks[targetIndex], newBlocks[currentIndex]];
      setBlocks(newBlocks);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    
    try {
      let result;
      if (currentNewsletterId) {
        result = await newsletterApi.updateNewsletter(currentNewsletterId, newsletterTitle, blocks);
      } else {
        result = await newsletterApi.createNewsletter(newsletterTitle, blocks);
        setCurrentNewsletterId(result.newsletter.id);
      }
      
      if (onSave) {
        onSave({ title: newsletterTitle, blocks });
      }
      
      await loadSavedNewsletters();
    } catch (error) {
      console.error('Failed to save newsletter:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = async () => {
    if (!currentNewsletterId) {
      await handleSave();
    }
    
    if (currentNewsletterId) {
      try {
        const result = await newsletterApi.exportNewsletter(currentNewsletterId);
        
        // Download HTML file
        const blob = new Blob([result.html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${newsletterTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Failed to export newsletter:', error);
      }
    }
  };

  const loadNewsletter = (newsletter: any) => {
    setNewsletterTitle(newsletter.title);
    setBlocks(newsletter.blocks);
    setCurrentNewsletterId(newsletter.id);
    setShowSavedNewsletters(false);
  };

  const deleteNewsletter = async (id: string) => {
    if (confirm('Are you sure you want to delete this newsletter?')) {
      try {
        await newsletterApi.deleteNewsletter(id);
        await loadSavedNewsletters();
        if (currentNewsletterId === id) {
          setCurrentNewsletterId(null);
          setNewsletterTitle('Custom Newsletter');
          setBlocks([]);
          addBlock('text');
        }
      } catch (error) {
        console.error('Failed to delete newsletter:', error);
      }
    }
  };

  const renderBlock = (block: Block, index: number) => {
    const isSelected = selectedBlock === block.id;
    
    return (
      <motion.div
        key={block.id}
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className={`relative group mb-4 rounded-xl transition-all duration-300 ${
          isSelected ? 'ring-2 ring-blue-500 shadow-lg' : 'hover:shadow-md'
        }`}
        onClick={() => setSelectedBlock(block.id)}
      >
        <Card className="p-4">
          {block.type === 'text' && (
            <TextBlockEditor block={block} onUpdate={updateBlock} />
          )}
          
          {block.type === 'button' && (
            <ButtonBlockEditor block={block} onUpdate={updateBlock} />
          )}
          
          {block.type === 'image' && (
            <ImageBlockEditor block={block} onUpdate={updateBlock} />
          )}
          
          {block.type === 'divider' && (
            <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent my-4"></div>
          )}
        </Card>
        
        {/* Block Controls */}
        <div className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex gap-1">
          <Button
            size="sm"
            variant="outline"
            className="w-6 h-6 rounded-full p-0 bg-white"
            onClick={(e) => {
              e.stopPropagation();
              moveBlock(block.id, 'up');
            }}
            disabled={index === 0}
          >
            ↑
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="w-6 h-6 rounded-full p-0 bg-white"
            onClick={(e) => {
              e.stopPropagation();
              moveBlock(block.id, 'down');
            }}
            disabled={index === blocks.length - 1}
          >
            ↓
          </Button>
          <Button
            size="sm"
            variant="destructive"
            className="w-6 h-6 rounded-full p-0"
            onClick={(e) => {
              e.stopPropagation();
              removeBlock(block.id);
            }}
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </motion.div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Edit className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Newsletter Editor</h2>
              <p className="text-sm text-gray-500">Create and edit your newsletters</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setShowSavedNewsletters(!showSavedNewsletters)}
              variant="outline"
              size="sm"
              className="rounded-lg"
            >
              <Eye className="w-4 h-4 mr-2" />
              Saved ({savedNewsletters.length})
            </Button>
            
            <Button
              onClick={handleExport}
              variant="outline"
              size="sm"
              className="rounded-lg"
            >
              <Download className="w-4 h-4 mr-2" />
              Export HTML
            </Button>
            
            <Button
              onClick={handleSave}
              size="sm"
              className="rounded-lg bg-primary text-white"
              disabled={isSaving}
            >
              {isSaving ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Save
            </Button>
            
            <Button
              onClick={onClose}
              variant="ghost"
              size="sm"
              className="rounded-lg"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-80 border-r border-gray-200 p-4 overflow-y-auto bg-gray-50">
            {/* Newsletter Title */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Newsletter Title
              </label>
              <Input
                value={newsletterTitle}
                onChange={(e) => setNewsletterTitle(e.target.value)}
                placeholder="Enter newsletter title..."
                className="rounded-lg"
              />
            </div>

            {/* Add Blocks */}
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Add Blocks</h3>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={() => addBlock('text')}
                  variant="outline"
                  className="flex flex-col gap-2 h-auto py-3 rounded-lg"
                >
                  <Type className="w-4 h-4 text-blue-600" />
                  <span className="text-xs">Text</span>
                </Button>
                
                <Button
                  onClick={() => addBlock('image')}
                  variant="outline"
                  className="flex flex-col gap-2 h-auto py-3 rounded-lg"
                >
                  <ImageIcon className="w-4 h-4 text-green-600" />
                  <span className="text-xs">Image</span>
                </Button>
                
                <Button
                  onClick={() => addBlock('button')}
                  variant="outline"
                  className="flex flex-col gap-2 h-auto py-3 rounded-lg"
                >
                  <MousePointer className="w-4 h-4 text-purple-600" />
                  <span className="text-xs">Button</span>
                </Button>
                
                <Button
                  onClick={() => addBlock('divider')}
                  variant="outline"
                  className="flex flex-col gap-2 h-auto py-3 rounded-lg"
                >
                  <Minus className="w-4 h-4 text-gray-600" />
                  <span className="text-xs">Divider</span>
                </Button>
              </div>
            </div>

            {/* Saved Newsletters */}
            {showSavedNewsletters && (
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3">Saved Newsletters</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {savedNewsletters.map((newsletter) => (
                    <div
                      key={newsletter.id}
                      className="p-3 bg-white rounded-lg border border-gray-200 hover:border-blue-300 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-gray-900 truncate">
                            {newsletter.title}
                          </h4>
                          <p className="text-xs text-gray-500">
                            {newsletter.blocks.length} blocks
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => loadNewsletter(newsletter)}
                            className="w-6 h-6 p-0"
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteNewsletter(newsletter.id)}
                            className="w-6 h-6 p-0 text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Editor Area */}
          <div className="flex-1 overflow-y-auto p-6 bg-white">
            <div className="max-w-2xl mx-auto">
              <div className="mb-6 text-center">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  {newsletterTitle}
                </h1>
                <p className="text-gray-500 text-sm">
                  {blocks.length} block{blocks.length !== 1 ? 's' : ''}
                </p>
              </div>

              <AnimatePresence mode="popLayout">
                {blocks.map((block, index) => renderBlock(block, index))}
              </AnimatePresence>

              {blocks.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Edit className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Start creating</h3>
                  <p className="text-gray-500 text-sm mb-6">
                    Add blocks from the sidebar to build your newsletter.
                  </p>
                </div>
              )}

              {/* Add Block Button */}
              <div className="text-center mt-6">
                <div className="flex justify-center gap-2">
                  <Button
                    onClick={() => addBlock('text')}
                    variant="outline"
                    size="sm"
                    className="rounded-lg"
                  >
                    <Type className="w-3 h-3 mr-1 text-blue-600" />
                    Text
                  </Button>
                  <Button
                    onClick={() => addBlock('image')}
                    variant="outline"
                    size="sm"
                    className="rounded-lg"
                  >
                    <ImageIcon className="w-3 h-3 mr-1 text-green-600" />
                    Image
                  </Button>
                  <Button
                    onClick={() => addBlock('button')}
                    variant="outline"
                    size="sm"
                    className="rounded-lg"
                  >
                    <MousePointer className="w-3 h-3 mr-1 text-purple-600" />
                    Button
                  </Button>
                  <Button
                    onClick={() => addBlock('divider')}
                    variant="outline"
                    size="sm"
                    className="rounded-lg"
                  >
                    <Minus className="w-3 h-3 mr-1 text-gray-600" />
                    Divider
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Individual Block Editors
function TextBlockEditor({ block, onUpdate }: { block: Block; onUpdate: (id: string, updates: Partial<Block>) => void }) {
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(block.content);

  const handleSave = () => {
    onUpdate(block.id, { content });
    setIsEditing(false);
  };

  return (
    <div className="min-h-20">
      {isEditing ? (
        <div className="space-y-3">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Enter your text..."
            className="min-h-20 border-gray-200 rounded-lg"
            autoFocus
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleSave} className="rounded-lg">
              Save
            </Button>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => {
                setContent(block.content);
                setIsEditing(false);
              }}
              className="rounded-lg"
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => setIsEditing(true)}
          className="min-h-20 p-3 rounded-lg hover:bg-gray-50 cursor-text transition-colors whitespace-pre-wrap"
        >
          {block.content || 'Click to edit text...'}
        </div>
      )}
    </div>
  );
}

function ButtonBlockEditor({ block, onUpdate }: { block: Block; onUpdate: (id: string, updates: Partial<Block>) => void }) {
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(block.content);
  const [url, setUrl] = useState(block.url || '#');

  const handleSave = () => {
    onUpdate(block.id, { content, url });
    setIsEditing(false);
  };

  return (
    <div className="text-center space-y-4">
      <Button
        onClick={() => setIsEditing(true)}
        className="bg-primary text-white rounded-lg px-6 py-2"
      >
        {block.content || 'Click me'}
      </Button>

      {isEditing && (
        <div className="p-4 bg-gray-50 rounded-lg space-y-3">
          <div>
            <label className="text-sm font-medium mb-1 block">Button Text</label>
            <Input
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Enter button text..."
            />
          </div>
          
          <div>
            <label className="text-sm font-medium mb-1 block">Button URL</label>
            <Input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
            />
          </div>

          <div className="flex gap-2">
            <Button size="sm" onClick={handleSave}>
              Save
            </Button>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function ImageBlockEditor({ block, onUpdate }: { block: Block; onUpdate: (id: string, updates: Partial<Block>) => void }) {
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [imageUrl, setImageUrl] = useState(block.content || '');

  const handleUrlSubmit = () => {
    onUpdate(block.id, { content: imageUrl });
    setShowUrlInput(false);
  };

  const placeholderImage = "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&h=300&fit=crop";

  return (
    <div className="space-y-4">
      {block.content ? (
        <div className="space-y-4">
          <img
            src={block.content}
            alt="Newsletter image"
            className="w-full h-48 object-cover rounded-lg"
          />
          
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowUrlInput(true)}
              className="rounded-lg"
            >
              <Link className="w-4 h-4 mr-2" />
              Change URL
            </Button>
            
            <Button
              size="sm"
              variant="outline"
              onClick={() => onUpdate(block.id, { content: '' })}
              className="rounded-lg"
            >
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Upload className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="font-medium text-gray-900 mb-2">Add an image</h3>
          <p className="text-gray-500 text-sm mb-4">
            Add from URL or use placeholder
          </p>
          
          <div className="flex gap-2 justify-center">
            <Button
              size="sm"
              onClick={() => onUpdate(block.id, { content: placeholderImage })}
            >
              <Upload className="w-4 h-4 mr-2" />
              Use Placeholder
            </Button>
            
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowUrlInput(true)}
            >
              <Link className="w-4 h-4 mr-2" />
              From URL
            </Button>
          </div>
        </div>
      )}

      {showUrlInput && (
        <div className="p-4 bg-gray-50 rounded-lg">
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Enter image URL..."
            className="w-full p-2 border border-gray-200 rounded-lg mb-3 text-sm"
            onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()}
          />
          
          <div className="flex gap-2">
            <Button size="sm" onClick={handleUrlSubmit}>
              Add Image
            </Button>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => setShowUrlInput(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
