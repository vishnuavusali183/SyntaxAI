import { useState } from 'react';
import { Code, Search, Wand2, Copy, Check, Bug, Zap, Shield, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCodeReview, ReviewResult } from '@/hooks/useCodeReview';
import { useToast } from '@/hooks/use-toast';

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
];

const FOCUS_AREAS = [
  { id: 'bugs', label: 'Bugs', icon: Bug },
  { id: 'performance', label: 'Performance', icon: Zap },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'bestPractices', label: 'Best Practices', icon: Sparkles },
];

const SAMPLE_CODE = `function fetchData(url) {
  var result = null;
  
  fetch(url)
    .then(response => response.json())
    .then(data => {
      result = data;
      document.getElementById('output').innerHTML = data.message;
    });
  
  if (result == null) {
    console.log("Loading...");
  }
  
  return result;
}`;

interface CodeReviewTabProps {
  onRewriteReady: () => void;
}

const CodeReviewTab = ({ onRewriteReady }: CodeReviewTabProps) => {
  const [code, setCode] = useState(SAMPLE_CODE);
  const [language, setLanguage] = useState('javascript');
  const [focusAreas, setFocusAreas] = useState(['bugs', 'performance', 'security', 'bestPractices']);
  const [copied, setCopied] = useState(false);
  const { isReviewing, isRewriting, reviewResult, reviewCode, rewriteCode } = useCodeReview();
  const { toast } = useToast();

  const toggleFocusArea = (areaId: string) => {
    setFocusAreas((prev) =>
      prev.includes(areaId) ? prev.filter((id) => id !== areaId) : [...prev, areaId]
    );
  };

  const handleReview = async () => {
    if (!code.trim()) {
      toast({ title: 'Please enter some code to review', variant: 'destructive' });
      return;
    }
    await reviewCode(code, language, focusAreas);
    toast({ title: 'Review complete!', description: 'Check the results panel.' });
  };

  const handleRewrite = async () => {
    if (!code.trim()) {
      toast({ title: 'Please enter some code to rewrite', variant: 'destructive' });
      return;
    }
    await rewriteCode(code, language);
    toast({ title: 'Code rewritten!', description: 'View the improved code in the Rewritten Code tab.' });
    onRewriteReady();
  };

  const copyReview = () => {
    if (reviewResult) {
      const text = reviewResult.issues
        .map((i) => `[${i.severity.toUpperCase()}] ${i.title}: ${i.description}`)
        .join('\n\n');
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: 'Copied to clipboard!' });
    }
  };

  const getSeverityCount = (severity: string) => {
    return reviewResult?.issues.filter((i) => i.severity === severity).length || 0;
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {/* Left Panel - Code Input */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-foreground">Your Code</h3>
          </div>
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger className="w-[140px] bg-input border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((lang) => (
                <SelectItem key={lang.value} value={lang.value}>
                  {lang.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Paste your code here..."
          className="code-editor min-h-[300px] resize-none text-code-text"
        />

        {/* Focus Areas */}
        <div className="space-y-3">
          <Label className="text-sm text-muted-foreground">Focus Areas</Label>
          <div className="flex flex-wrap gap-3">
            {FOCUS_AREAS.map((area) => (
              <div
                key={area.id}
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => toggleFocusArea(area.id)}
              >
                <Checkbox
                  id={area.id}
                  checked={focusAreas.includes(area.id)}
                  className="border-primary data-[state=checked]:bg-primary"
                />
                <Label htmlFor={area.id} className="flex items-center gap-1.5 cursor-pointer text-sm">
                  <area.icon className="w-3.5 h-3.5" />
                  {area.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button
            onClick={handleReview}
            disabled={isReviewing || isRewriting}
            className="flex-1 gradient-primary hover:opacity-90 text-white"
          >
            {isReviewing ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Analyzing...
              </span>
            ) : (
              <>
                <Search className="w-4 h-4 mr-2" />
                Review Code
              </>
            )}
          </Button>
          <Button
            onClick={handleRewrite}
            disabled={isReviewing || isRewriting}
            className="flex-1 gradient-success hover:opacity-90 text-white"
          >
            {isRewriting ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Rewriting...
              </span>
            ) : (
              <>
                <Wand2 className="w-4 h-4 mr-2" />
                Fix & Rewrite Code
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Right Panel - Review Results */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-accent" />
          <h3 className="font-semibold text-foreground">Review Results</h3>
        </div>

        {/* Severity Badges */}
        <div className="flex flex-wrap gap-2">
          <Badge className="bg-severity-critical/20 text-severity-critical border-severity-critical/30">
            Critical: {getSeverityCount('critical')}
          </Badge>
          <Badge className="bg-severity-high/20 text-severity-high border-severity-high/30">
            High: {getSeverityCount('high')}
          </Badge>
          <Badge className="bg-severity-medium/20 text-severity-medium border-severity-medium/30">
            Medium: {getSeverityCount('medium')}
          </Badge>
          <Badge className="bg-severity-low/20 text-severity-low border-severity-low/30">
            Low: {getSeverityCount('low')}
          </Badge>
        </div>

        {/* Results Tabs */}
        <Tabs defaultValue="review" className="flex-1">
          <TabsList className="bg-secondary">
            <TabsTrigger value="review">Review</TabsTrigger>
            <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
          </TabsList>

          <TabsContent value="review" className="mt-4">
            <div className="code-editor p-4 min-h-[280px] max-h-[400px] overflow-y-auto space-y-4">
              {reviewResult ? (
                reviewResult.issues.map((issue, index) => (
                  <div key={index} className="border-b border-border/50 pb-3 last:border-0">
                    <div className="flex items-start gap-2">
                      <Badge
                        variant="outline"
                        className={`text-xs shrink-0 ${
                          issue.severity === 'critical'
                            ? 'border-severity-critical text-severity-critical'
                            : issue.severity === 'high'
                            ? 'border-severity-high text-severity-high'
                            : issue.severity === 'medium'
                            ? 'border-severity-medium text-severity-medium'
                            : 'border-severity-low text-severity-low'
                        }`}
                      >
                        {issue.severity}
                      </Badge>
                      <div>
                        <p className="font-medium text-foreground">{issue.title}</p>
                        <p className="text-sm text-muted-foreground mt-1">{issue.description}</p>
                        {issue.suggestion && (
                          <p className="text-sm text-accent mt-2">💡 {issue.suggestion}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <p>Click "Review Code" to analyze your code</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="suggestions" className="mt-4">
            <div className="code-editor p-4 min-h-[280px] max-h-[400px] overflow-y-auto space-y-3">
              {reviewResult?.suggestions.map((suggestion, index) => (
                <div key={index} className="flex items-start gap-2 text-sm">
                  <span className="text-accent">→</span>
                  <p className="text-foreground">{suggestion}</p>
                </div>
              )) || (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <p>Suggestions will appear after review</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Copy Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={copyReview}
          disabled={!reviewResult}
          className="w-full border-border"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 mr-2" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 mr-2" />
              Copy Review
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default CodeReviewTab;
