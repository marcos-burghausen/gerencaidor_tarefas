"use client"

import { useState } from "react"
import { 
  User, 
  Bell, 
  Lock, 
  Palette,
  Clock,
  Globe,
  Save,
  Camera,
  Trash2,
  Shield,
  Smartphone
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"

export default function SettingsPage() {
  const [isSaving, setIsSaving] = useState(false)
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    taskReminders: true,
    weeklyReport: true,
    teamUpdates: false,
  })
  const [pomodoroSettings, setPomodoroSettings] = useState({
    focusDuration: "25",
    shortBreak: "5",
    longBreak: "15",
    autoStartBreaks: true,
    autoStartPomodoros: false,
    soundEnabled: true,
  })

  const handleSave = async () => {
    setIsSaving(true)
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsSaving(false)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Configurações</h1>
        <p className="text-muted-foreground">
          Gerencie suas preferências e configurações da conta
        </p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="bg-card border border-border p-1">
          <TabsTrigger 
            value="profile" 
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <User className="w-4 h-4 mr-2" />
            Perfil
          </TabsTrigger>
          <TabsTrigger 
            value="notifications"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <Bell className="w-4 h-4 mr-2" />
            Notificações
          </TabsTrigger>
          <TabsTrigger 
            value="timer"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <Clock className="w-4 h-4 mr-2" />
            Cronômetro
          </TabsTrigger>
          <TabsTrigger 
            value="security"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <Lock className="w-4 h-4 mr-2" />
            Segurança
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Informações Pessoais</CardTitle>
              <CardDescription className="text-muted-foreground">
                Atualize suas informações de perfil
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Avatar */}
              <div className="flex items-center gap-6">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center">
                    <span className="text-2xl font-bold text-secondary-foreground">JS</span>
                  </div>
                  <button className="absolute bottom-0 right-0 p-1.5 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-smooth">
                    <Camera className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">João Silva</h3>
                  <p className="text-sm text-muted-foreground">joao@email.com</p>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-2 border-border text-foreground hover:bg-muted"
                  >
                    Alterar foto
                  </Button>
                </div>
              </div>

              <Separator className="bg-border" />

              {/* Form Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="text-foreground">Nome</Label>
                  <Input
                    id="firstName"
                    defaultValue="João"
                    className="bg-background border-border focus:border-primary"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName" className="text-foreground">Sobrenome</Label>
                  <Input
                    id="lastName"
                    defaultValue="Silva"
                    className="bg-background border-border focus:border-primary"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-foreground">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    defaultValue="joao@email.com"
                    className="bg-background border-border focus:border-primary"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-foreground">Telefone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    defaultValue="+55 11 99999-9999"
                    className="bg-background border-border focus:border-primary"
                  />
                </div>
              </div>

              <Separator className="bg-border" />

              {/* Preferences */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-foreground">Idioma</Label>
                  <Select defaultValue="pt-BR">
                    <SelectTrigger className="bg-background border-border">
                      <Globe className="w-4 h-4 mr-2 text-muted-foreground" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="pt-BR" className="text-foreground">Português (Brasil)</SelectItem>
                      <SelectItem value="en-US" className="text-foreground">English (US)</SelectItem>
                      <SelectItem value="es-ES" className="text-foreground">Español</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground">Fuso Horário</Label>
                  <Select defaultValue="America/Sao_Paulo">
                    <SelectTrigger className="bg-background border-border">
                      <Clock className="w-4 h-4 mr-2 text-muted-foreground" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="America/Sao_Paulo" className="text-foreground">São Paulo (GMT-3)</SelectItem>
                      <SelectItem value="America/New_York" className="text-foreground">New York (GMT-5)</SelectItem>
                      <SelectItem value="Europe/London" className="text-foreground">London (GMT+0)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end">
                <Button 
                  onClick={handleSave}
                  disabled={isSaving}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  {isSaving ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      <span>Salvando...</span>
                    </div>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Salvar Alterações
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Preferências de Notificação</CardTitle>
              <CardDescription className="text-muted-foreground">
                Escolha como deseja receber notificações
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="space-y-0.5">
                    <Label className="text-foreground font-medium">Notificações por Email</Label>
                    <p className="text-sm text-muted-foreground">
                      Receba atualizações importantes por email
                    </p>
                  </div>
                  <Switch
                    checked={notifications.email}
                    onCheckedChange={(checked) => 
                      setNotifications({ ...notifications, email: checked })
                    }
                    className="data-[state=checked]:bg-primary"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="space-y-0.5">
                    <Label className="text-foreground font-medium">Notificações Push</Label>
                    <p className="text-sm text-muted-foreground">
                      Receba notificações no navegador
                    </p>
                  </div>
                  <Switch
                    checked={notifications.push}
                    onCheckedChange={(checked) => 
                      setNotifications({ ...notifications, push: checked })
                    }
                    className="data-[state=checked]:bg-primary"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="space-y-0.5">
                    <Label className="text-foreground font-medium">Lembretes de Tarefas</Label>
                    <p className="text-sm text-muted-foreground">
                      Seja notificado quando uma tarefa estiver próxima do prazo
                    </p>
                  </div>
                  <Switch
                    checked={notifications.taskReminders}
                    onCheckedChange={(checked) => 
                      setNotifications({ ...notifications, taskReminders: checked })
                    }
                    className="data-[state=checked]:bg-primary"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="space-y-0.5">
                    <Label className="text-foreground font-medium">Relatório Semanal</Label>
                    <p className="text-sm text-muted-foreground">
                      Receba um resumo semanal da sua produtividade
                    </p>
                  </div>
                  <Switch
                    checked={notifications.weeklyReport}
                    onCheckedChange={(checked) => 
                      setNotifications({ ...notifications, weeklyReport: checked })
                    }
                    className="data-[state=checked]:bg-primary"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="space-y-0.5">
                    <Label className="text-foreground font-medium">Atualizações da Equipe</Label>
                    <p className="text-sm text-muted-foreground">
                      Seja notificado sobre atividades dos membros da equipe
                    </p>
                  </div>
                  <Switch
                    checked={notifications.teamUpdates}
                    onCheckedChange={(checked) => 
                      setNotifications({ ...notifications, teamUpdates: checked })
                    }
                    className="data-[state=checked]:bg-primary"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Timer Tab */}
        <TabsContent value="timer" className="space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Configurações do Pomodoro</CardTitle>
              <CardDescription className="text-muted-foreground">
                Personalize seu cronômetro Pomodoro
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label className="text-foreground">Duração do Foco (min)</Label>
                  <Select 
                    value={pomodoroSettings.focusDuration}
                    onValueChange={(value) => 
                      setPomodoroSettings({ ...pomodoroSettings, focusDuration: value })
                    }
                  >
                    <SelectTrigger className="bg-background border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="15" className="text-foreground">15 minutos</SelectItem>
                      <SelectItem value="20" className="text-foreground">20 minutos</SelectItem>
                      <SelectItem value="25" className="text-foreground">25 minutos</SelectItem>
                      <SelectItem value="30" className="text-foreground">30 minutos</SelectItem>
                      <SelectItem value="45" className="text-foreground">45 minutos</SelectItem>
                      <SelectItem value="60" className="text-foreground">60 minutos</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground">Pausa Curta (min)</Label>
                  <Select 
                    value={pomodoroSettings.shortBreak}
                    onValueChange={(value) => 
                      setPomodoroSettings({ ...pomodoroSettings, shortBreak: value })
                    }
                  >
                    <SelectTrigger className="bg-background border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="3" className="text-foreground">3 minutos</SelectItem>
                      <SelectItem value="5" className="text-foreground">5 minutos</SelectItem>
                      <SelectItem value="10" className="text-foreground">10 minutos</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground">Pausa Longa (min)</Label>
                  <Select 
                    value={pomodoroSettings.longBreak}
                    onValueChange={(value) => 
                      setPomodoroSettings({ ...pomodoroSettings, longBreak: value })
                    }
                  >
                    <SelectTrigger className="bg-background border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="10" className="text-foreground">10 minutos</SelectItem>
                      <SelectItem value="15" className="text-foreground">15 minutos</SelectItem>
                      <SelectItem value="20" className="text-foreground">20 minutos</SelectItem>
                      <SelectItem value="30" className="text-foreground">30 minutos</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator className="bg-border" />

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="space-y-0.5">
                    <Label className="text-foreground font-medium">Auto-iniciar Pausas</Label>
                    <p className="text-sm text-muted-foreground">
                      Iniciar pausas automaticamente após o foco
                    </p>
                  </div>
                  <Switch
                    checked={pomodoroSettings.autoStartBreaks}
                    onCheckedChange={(checked) => 
                      setPomodoroSettings({ ...pomodoroSettings, autoStartBreaks: checked })
                    }
                    className="data-[state=checked]:bg-primary"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="space-y-0.5">
                    <Label className="text-foreground font-medium">Auto-iniciar Pomodoros</Label>
                    <p className="text-sm text-muted-foreground">
                      Iniciar foco automaticamente após as pausas
                    </p>
                  </div>
                  <Switch
                    checked={pomodoroSettings.autoStartPomodoros}
                    onCheckedChange={(checked) => 
                      setPomodoroSettings({ ...pomodoroSettings, autoStartPomodoros: checked })
                    }
                    className="data-[state=checked]:bg-primary"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="space-y-0.5">
                    <Label className="text-foreground font-medium">Som de Notificação</Label>
                    <p className="text-sm text-muted-foreground">
                      Tocar som ao finalizar sessões
                    </p>
                  </div>
                  <Switch
                    checked={pomodoroSettings.soundEnabled}
                    onCheckedChange={(checked) => 
                      setPomodoroSettings({ ...pomodoroSettings, soundEnabled: checked })
                    }
                    className="data-[state=checked]:bg-primary"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button 
                  onClick={handleSave}
                  disabled={isSaving}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  {isSaving ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      <span>Salvando...</span>
                    </div>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Salvar Configurações
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Alterar Senha</CardTitle>
              <CardDescription className="text-muted-foreground">
                Mantenha sua conta segura atualizando sua senha
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currentPassword" className="text-foreground">Senha Atual</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  className="bg-background border-border focus:border-primary max-w-md"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword" className="text-foreground">Nova Senha</Label>
                <Input
                  id="newPassword"
                  type="password"
                  className="bg-background border-border focus:border-primary max-w-md"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-foreground">Confirmar Nova Senha</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  className="bg-background border-border focus:border-primary max-w-md"
                />
              </div>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Atualizar Senha
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Shield className="w-5 h-5 text-success" />
                Autenticação de Dois Fatores
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Adicione uma camada extra de segurança à sua conta
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-muted">
                    <Smartphone className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Autenticador App</p>
                    <p className="text-sm text-muted-foreground">Use um app como Google Authenticator</p>
                  </div>
                </div>
                <Badge className="bg-muted text-muted-foreground">Não configurado</Badge>
              </div>
              <Button 
                variant="outline" 
                className="mt-4 border-border text-foreground hover:bg-muted"
              >
                Configurar 2FA
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-card border-border border-destructive/50">
            <CardHeader>
              <CardTitle className="text-destructive">Zona de Perigo</CardTitle>
              <CardDescription className="text-muted-foreground">
                Ações irreversíveis para sua conta
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 rounded-lg bg-destructive/10">
                <div>
                  <p className="font-medium text-foreground">Excluir Conta</p>
                  <p className="text-sm text-muted-foreground">
                    Uma vez excluída, todos os seus dados serão permanentemente removidos
                  </p>
                </div>
                <Button 
                  variant="outline" 
                  className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Excluir Conta
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
