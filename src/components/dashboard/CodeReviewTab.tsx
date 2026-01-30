import { useState } from 'react';
import { Code, Search, Wand2, Copy, Check, Bug, Zap, Shield, Sparkles, FileCode, AlertTriangle, Lightbulb, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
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
  { value: 'python', label: 'Python' },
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

const SAMPLE_CODE = `import sqlite3

def get_user_by_username(username):
    conn = sqlite3.connect('users.db')
    cursor = conn.cursor()
    # Vulnerable to SQL injection
    query = f"SELECT * FROM users WHERE username = '{username}'"
    cursor.execute(query)
    result = cursor.fetchone()
    conn.close()
    return result`;

interface CodeReviewTabProps {
  onRewriteReady: () => void;
}

const CodeReviewTab = ({ onRewriteReady }: CodeReviewTabProps) => {
  const [code, setCode] = useState(SAMPLE_CODE);
  const [language, setLanguage] = useState('python');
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

  const getKeyIssues = () => {
    if (!reviewResult) return [];
    return reviewResult.issues.slice(0, 4).map((issue, index) => ({
      id: index,
      title: issue.title,
      description: issue.description,
      severity: issue.severity,
      suggestion: issue.suggestion,
    }));
  };

  const getDetailedExplanation = () => {
    if (!reviewResult) return '';
    
    const criticalIssues = reviewResult.issues.filter(i => i.severity === 'critical');
    const highIssues = reviewResult.issues.filter(i => i.severity === 'high');
    
    let explanation = `## Code Review Analysis\n\n`;
    explanation += `Found **${reviewResult.issues.length} issue(s)** in your ${language} code.\n\n`;
    
    if (criticalIssues.length > 0) {
      explanation += `### Critical Issues (${criticalIssues.length})\n\n`;
      criticalIssues.forEach(issue => {
        explanation += `- **${issue.title}**: ${issue.description}\n`;
        if (issue.suggestion) {
          explanation += `  - 💡 **Suggestion**: ${issue.suggestion}\n`;
        }
      });
      explanation += `\n`;
    }
    
    if (highIssues.length > 0) {
      explanation += `### High Priority Issues (${highIssues.length})\n\n`;
      highIssues.forEach(issue => {
        explanation += `- **${issue.title}**: ${issue.description}\n`;
        if (issue.suggestion) {
          explanation += `  - 💡 **Suggestion**: ${issue.suggestion}\n`;
        }
      });
      explanation += `\n`;
    }
    
    explanation += `### Summary\n\n`;
    explanation += `The code review identified several areas that need attention. `;
    explanation += `Priority should be given to addressing critical and high-severity issues first, `;
    explanation += `as they may impact security, functionality, or code reliability. `;
    explanation += `Consider implementing the suggested fixes to improve code quality and maintainability.`;
    
    return explanation;
  };

  return (
    <div className="space-y-6">
      {/* Code Input Section */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code className="w-5 h-5 text-gray-300" />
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
          className="code-editor min-h-[200px] resize-none text-code-text"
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
                  className="border-gray-500 data-[state=checked]:bg-gray-600"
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

      {/* Review Results - Side by Side Layout */}
      {reviewResult && (
        <>
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Original Code */}
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Code className="w-5 h-5 text-muted-foreground" />
                <h3 className="font-semibold text-foreground">Original Code</h3>
              </div>
              <div className="code-editor p-4 min-h-[300px] max-h-[400px] overflow-auto">
                <pre className="text-sm text-code-text whitespace-pre-wrap font-mono">
                  {code}
                </pre>
              </div>
            </div>

            {/* Review Analysis */}
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCode className="w-5 h-5 text-gray-400" />
                  <h3 className="font-semibold text-foreground">Review Analysis</h3>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyReview}
                  className="border-border"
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

              {/* Severity Summary */}
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-gray-800/50 text-gray-300 border-gray-600">
                  Critical: {getSeverityCount('critical')}
                </Badge>
                <Badge className="bg-gray-700/50 text-gray-300 border-gray-600">
                  High: {getSeverityCount('high')}
                </Badge>
                <Badge className="bg-gray-600/50 text-gray-300 border-gray-500">
                  Medium: {getSeverityCount('medium')}
                </Badge>
                <Badge className="bg-gray-500/50 text-gray-200 border-gray-500">
                  Low: {getSeverityCount('low')}
                </Badge>
              </div>

              {/* Issues List */}
              <div className="code-editor p-4 min-h-[200px] max-h-[300px] overflow-y-auto space-y-3">
                {reviewResult.issues.slice(0, 3).map((issue, index) => (
                  <div key={index} className="border-b border-border/50 pb-3 last:border-0">
                    <div className="flex items-start gap-2">
                      <Badge
                        variant="outline"
                        className={`text-xs shrink-0 ${
                          issue.severity === 'critical'
                            ? 'border-gray-400 text-gray-300'
                            : issue.severity === 'high'
                            ? 'border-gray-500 text-gray-300'
                            : issue.severity === 'medium'
                            ? 'border-gray-600 text-gray-400'
                            : 'border-gray-700 text-gray-400'
                        }`}
                      >
                        {issue.severity}
                      </Badge>
                      <div className="flex-1">
                        <p className="font-medium text-foreground text-sm">{issue.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">{issue.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
                {reviewResult.issues.length > 3 && (
                  <p className="text-xs text-muted-foreground text-center pt-2">
                    +{reviewResult.issues.length - 3} more issue(s)
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Key Issues */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-gray-400" />
              <h3 className="font-semibold text-foreground">Key Issues</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {getKeyIssues().map((issue, index) => {
                const icons = [Bug, Shield, Zap, Sparkles];
                const IconComponent = icons[index] || AlertTriangle;
                return (
                  <Card key={issue.id} className="glass-card border-border/50">
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gray-700/30 flex items-center justify-center border border-gray-700/50 shrink-0">
                          <IconComponent className="w-5 h-5 text-gray-300" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge
                              variant="outline"
                              className={`text-xs ${
                                issue.severity === 'critical'
                                  ? 'border-gray-400 text-gray-300'
                                  : issue.severity === 'high'
                                  ? 'border-gray-500 text-gray-300'
                                  : issue.severity === 'medium'
                                  ? 'border-gray-600 text-gray-400'
                                  : 'border-gray-700 text-gray-400'
                              }`}
                            >
                              {issue.severity}
                            </Badge>
                            <span className="text-sm font-medium text-foreground">{issue.title}</span>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {issue.description}
                          </p>
                          {issue.suggestion && (
                            <p className="text-xs text-gray-300 mt-2 flex items-start gap-1">
                              <Lightbulb className="w-3 h-3 mt-0.5 shrink-0" />
                              <span>{issue.suggestion}</span>
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Detailed Explanation */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-gray-400" />
              <h3 className="font-semibold text-foreground">Detailed Explanation</h3>
            </div>
            <div className="prose prose-invert prose-sm max-w-none">
              <div className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {getDetailedExplanation()}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Empty State */}
      {!reviewResult && (
        <div className="glass-card p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-secondary flex items-center justify-center">
            <Search className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No Review Results Yet</h3>
          <p className="text-muted-foreground">
            Enter your code above and click "Review Code" to analyze it for issues.
          </p>
        </div>
      )}
    </div>
  );
};

export default CodeReviewTab;
