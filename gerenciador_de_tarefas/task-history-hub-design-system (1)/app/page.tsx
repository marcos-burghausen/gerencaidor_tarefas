"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Clock, CheckCircle2, ArrowRight, Github, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"

function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password)) score++
  if (/[a-z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  if (score <= 2) return { score: 1, label: "Fraca", color: "bg-destructive" }
  if (score <= 4) return { score: 2, label: "Média", color: "bg-[#f59e0b]" }
  return { score: 3, label: "Forte", color: "bg-success" }
}

export default function LoginPage() {
  const router = useRouter()
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [password, setPassword] = useState("")

  const passwordStrength = useMemo(() => getPasswordStrength(password), [password])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsLoading(false)
    // Navigate to dashboard after login/register
    router.push("/dashboard")
  }

  const handleSocialLogin = async () => {
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 800))
    setIsLoading(false)
    router.push("/dashboard")
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-card relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-secondary/20" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Clock className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold text-foreground">Task History Hub</span>
          </div>

          {/* Features */}
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl font-bold text-foreground leading-tight text-balance">
                Gerencie suas tarefas.<br />
                Controle seu tempo.
              </h1>
              <p className="mt-4 text-lg text-muted-foreground max-w-md">
                A plataforma completa para gerenciamento de tarefas e controle de tempo que você precisa para aumentar sua produtividade.
              </p>
            </div>

            <div className="space-y-4">
              {[
                "Rastreamento de tempo em tempo real",
                "Relatórios detalhados e insights",
                "Colaboração em equipe",
                "Integrações com suas ferramentas favoritas"
              ].map((feature, index) => (
                <div key={index} className="flex items-center gap-3 text-foreground">
                  <div className="w-6 h-6 rounded-full bg-success/20 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4 text-success" />
                  </div>
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Testimonial */}
          <div className="bg-muted/50 rounded-lg p-6 backdrop-blur-sm border border-border">
            <p className="text-foreground italic">
              {'"'}O Task History Hub transformou a forma como gerencio meus projetos. Agora tenho total controle sobre meu tempo e produtividade.{'"'}
            </p>
            <div className="mt-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                <span className="text-sm font-semibold text-secondary-foreground">MC</span>
              </div>
              <div>
                <p className="font-medium text-foreground">Maria Costa</p>
                <p className="text-sm text-muted-foreground">Product Manager, TechCorp</p>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-20 right-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Clock className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold text-foreground">Task History Hub</span>
          </div>

          {/* Header */}
          <div className="text-center">
            <h2 className="text-2xl font-bold text-foreground">
              {isLogin ? "Bem-vindo de volta" : "Crie sua conta"}
            </h2>
            <p className="mt-2 text-muted-foreground">
              {isLogin 
                ? "Entre com sua conta para continuar" 
                : "Comece gratuitamente. Não é necessário cartão de crédito."
              }
            </p>
          </div>

          {/* Social Login */}
          <div className="space-y-3">
            <Button 
              variant="outline" 
              className="w-full h-11 bg-card border-border hover:bg-muted transition-smooth"
              onClick={handleSocialLogin}
              disabled={isLoading}
            >
              <Github className="w-5 h-5 mr-2" />
              Continuar com GitHub
            </Button>
            <Button 
              variant="outline" 
              className="w-full h-11 bg-card border-border hover:bg-muted transition-smooth"
              onClick={handleSocialLogin}
              disabled={isLoading}
            >
              <Mail className="w-5 h-5 mr-2" />
              Continuar com Google
            </Button>
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-background text-muted-foreground">ou continue com email</span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="name" className="text-foreground">Nome completo</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Seu nome"
                  className="h-11 bg-card border-border focus:border-primary focus:ring-primary transition-smooth"
                  required={!isLogin}
                />
              </div>
            )}

            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="username" className="text-foreground">Username</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="seu_username"
                  className="h-11 bg-card border-border focus:border-primary focus:ring-primary transition-smooth"
                  required={!isLogin}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                className="h-11 bg-card border-border focus:border-primary focus:ring-primary transition-smooth"
                required
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-foreground">Senha</Label>
                {isLogin && (
                  <button 
                    type="button"
                    className="text-sm text-primary hover:text-primary/80 transition-smooth"
                  >
                    Esqueceu a senha?
                  </button>
                )}
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 bg-card border-border focus:border-primary focus:ring-primary pr-10 transition-smooth"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-smooth"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {/* Password Strength Indicator */}
              {!isLogin && password && (
                <div className="space-y-2">
                  <div className="flex gap-1">
                    {[1, 2, 3].map((level) => (
                      <div
                        key={level}
                        className={`h-1.5 flex-1 rounded-full transition-smooth ${
                          level <= passwordStrength.score
                            ? passwordStrength.color
                            : "bg-muted"
                        }`}
                      />
                    ))}
                  </div>
                  <p className={`text-xs ${
                    passwordStrength.score === 1 ? "text-destructive" :
                    passwordStrength.score === 2 ? "text-[#f59e0b]" :
                    "text-success"
                  }`}>
                    Força da senha: {passwordStrength.label}
                  </p>
                </div>
              )}
            </div>

            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-foreground">Confirmar senha</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="h-11 bg-card border-border focus:border-primary focus:ring-primary pr-10 transition-smooth"
                    required={!isLogin}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-smooth"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            )}

            {isLogin && (
              <div className="flex items-center gap-2">
                <Checkbox id="remember" className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary" />
                <Label htmlFor="remember" className="text-sm text-muted-foreground cursor-pointer">
                  Manter conectado
                </Label>
              </div>
            )}

            {!isLogin && (
              <div className="flex items-start gap-2">
                <Checkbox id="terms" className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary mt-0.5" required />
                <Label htmlFor="terms" className="text-sm text-muted-foreground cursor-pointer leading-relaxed">
                  Eu concordo com os{" "}
                  <a href="#" className="text-primary hover:underline">Termos de Serviço</a>
                  {" "}e{" "}
                  <a href="#" className="text-primary hover:underline">Política de Privacidade</a>
                </Label>
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-medium transition-smooth"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  <span>Processando...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span>{isLogin ? "Entrar" : "Criar conta"}</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              )}
            </Button>
          </form>

          {/* Switch Mode */}
          <p className="text-center text-muted-foreground">
            {isLogin ? "Não tem uma conta?" : "Já tem uma conta?"}{" "}
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-primary hover:text-primary/80 font-medium transition-smooth"
            >
              {isLogin ? "Cadastre-se" : "Faça login"}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
