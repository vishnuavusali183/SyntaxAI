import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    const success = login(email, password);
    setIsLoading(false);

    if (success) {
      toast({
        title: 'Welcome back!',
        description: 'Successfully logged in to Code Review Agent.',
      });
      navigate('/dashboard');
    } else {
      toast({
        title: 'Login failed',
        description: 'Invalid credentials. Try the demo credentials below.',
        variant: 'destructive',
      });
    }
  };

  const fillDemoCredentials = () => {
    setEmail('demo@coderev.com');
    setPassword('password123');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-secondary/30">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gray-900/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gray-800/20 rounded-full blur-3xl" />
      </div>

      <Card className="w-full max-w-md glass-card animate-glow relative z-10">
        <CardHeader className="text-center space-y-4 pb-8">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center shadow-lg border border-gray-700">
            <Bot className="w-8 h-8 text-gray-200" />
          </div>
          <div>
            <CardTitle className="text-3xl font-bold gradient-text">
              Code Review Agent
            </CardTitle>
            <CardDescription className="text-muted-foreground mt-2">
              AI-Powered Code Analysis & Rewriting
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-input border-border focus:border-gray-500"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 bg-input border-border focus:border-gray-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full gradient-primary hover:opacity-90 transition-opacity text-white font-semibold py-6"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>

          {/* Demo credentials box */}
          <div
            onClick={fillDemoCredentials}
            className="p-4 rounded-lg bg-secondary/50 border border-border/50 cursor-pointer hover:bg-secondary/70 transition-colors group"
          >
            <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-gray-500 animate-pulse" />
              Demo Credentials (click to fill)
            </p>
            <div className="text-sm font-mono text-foreground group-hover:text-gray-300 transition-colors">
              <p>Email: demo@coderev.com</p>
              <p>Password: password123</p>
            </div>
          </div>

          {/* Footer branding */}
          <div className="pt-4 text-center border-t border-border/50">
            <p className="text-xs text-muted-foreground">
              Powered by <span className="text-gray-300 font-medium">Groq</span> + <span className="text-gray-400 font-medium">Llama 3.3</span>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
