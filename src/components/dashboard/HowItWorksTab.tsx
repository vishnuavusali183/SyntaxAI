import { Code, Search, Wand2, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const STEPS = [
  {
    icon: Code,
    number: '01',
    title: 'Paste Your Code',
    description: 'Select your programming language (JavaScript, TypeScript, HTML, or CSS) and paste your code into the editor. The AI is ready to analyze any web development code.',
    color: 'from-purple-500 to-blue-500',
  },
  {
    icon: Search,
    number: '02',
    title: 'Get Instant Review',
    description: 'Our AI analyzes your code for bugs, performance issues, security vulnerabilities, and best practice violations. Get detailed feedback with severity levels and actionable suggestions.',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Wand2,
    number: '03',
    title: 'Auto-Rewrite',
    description: 'Let the AI automatically fix and improve your code. Get production-ready code with all issues resolved, better type safety, and improved readability.',
    color: 'from-cyan-500 to-green-500',
  },
];

const HowItWorksTab = () => {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold gradient-text mb-3">How It Works</h2>
        <p className="text-muted-foreground">
          Three simple steps to review and improve your code with AI-powered analysis.
        </p>
      </div>

      {/* Steps */}
      <div className="grid md:grid-cols-3 gap-6">
        {STEPS.map((step, index) => (
          <div key={index} className="relative">
            <Card className="glass-card border-border/50 h-full">
              <CardContent className="p-6 space-y-4">
                {/* Step Number */}
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg`}>
                  <step.icon className="w-6 h-6 text-white" />
                </div>

                {/* Content */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-mono text-primary">{step.number}</span>
                    <h3 className="text-lg font-semibold text-foreground">{step.title}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Arrow connector */}
            {index < STEPS.length - 1 && (
              <div className="hidden md:block absolute top-1/2 -right-3 transform -translate-y-1/2 z-10">
                <ArrowRight className="w-6 h-6 text-border" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Features Grid */}
      <div className="glass-card p-6 mt-8">
        <h3 className="font-semibold text-foreground mb-4">Supported Features</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-severity-critical" />
            <span className="text-muted-foreground">Bug Detection</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-severity-high" />
            <span className="text-muted-foreground">Performance Analysis</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-severity-medium" />
            <span className="text-muted-foreground">Security Scanning</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-severity-low" />
            <span className="text-muted-foreground">Best Practices</span>
          </div>
        </div>
      </div>

      {/* Powered By */}
      <div className="text-center pt-4">
        <p className="text-sm text-muted-foreground">
          Powered by <span className="text-primary font-medium">Groq</span> + <span className="text-accent font-medium">Llama 3.3</span> for lightning-fast AI inference
        </p>
      </div>
    </div>
  );
};

export default HowItWorksTab;
