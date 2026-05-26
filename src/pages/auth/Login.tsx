import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Eye, EyeOff, Zap, Mail, Lock } from 'lucide-react'
import { useAuthStore } from '../../stores/useAuthStore'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { ToastProvider } from '../../components/ui/Toast'

export const Login: React.FC = () => {
  const navigate = useNavigate()
  const { login, isLoading } = useAuthStore()
  const [email, setEmail]   = useState('demo@letgodact.bj')
  const [mdp, setMdp]       = useState('Demo2026!')
  const [affMdp, setAffMdp] = useState(false)
  const [erreur, setErreur] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setErreur('')
    try { await login(email, mdp); navigate('/selection-caisse') }
    catch (err: unknown) { setErreur(err instanceof Error ? err.message : 'Erreur de connexion') }
  }

  return (
    <div className="min-h-screen bg-primary-900 flex items-center justify-center p-4">
      <ToastProvider/>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gold-400 flex items-center justify-center mx-auto mb-4 shadow-lg"><Zap size={28} className="text-primary-900" strokeWidth={2.5}/></div>
          <h1 className="text-2xl font-bold text-white">Caisse Digitale Pro</h1>
          <p className="text-primary-100/60 text-sm mt-1">Let God Act · Cotonou, Bénin</p>
        </div>
        <div className="bg-white rounded-3xl p-6 shadow-modal">
          <h2 className="text-lg font-bold text-primary-900 mb-5">Connexion à votre caisse</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input label="Email" type="email" value={email} onChange={e=>setEmail(e.target.value)} required icon={<Mail size={15}/>} placeholder="demo@letgodact.bj"/>
            <Input label="Mot de passe" type={affMdp?'text':'password'} value={mdp} onChange={e=>setMdp(e.target.value)} required icon={<Lock size={15}/>}
              suffix={<button type="button" onClick={()=>setAffMdp(!affMdp)} className="text-gray-400 hover:text-gray-600 pointer-events-auto">{affMdp?<EyeOff size={15}/>:<Eye size={15}/>}</button>}/>
            {erreur && <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-danger font-medium">{erreur}</div>}
            <Button variant="primary" size="lg" fullWidth type="submit" loading={isLoading}>Se connecter</Button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-4">
            Pas encore de compte ? <Link to="/auth/register" className="text-primary-600 font-semibold hover:underline">Créer votre boutique →</Link>
          </p>
        </div>
        <div className="mt-4 bg-white/10 rounded-2xl p-4 space-y-2">
          <p className="text-primary-100/70 text-xs font-semibold text-center mb-2">Comptes de démonstration</p>
          <div className="flex gap-2">
            <button type="button" onClick={()=>{setEmail('demo@letgodact.bj');setMdp('Demo2026!')}} className="flex-1 bg-white/10 hover:bg-white/20 rounded-xl p-2 text-center transition-colors">
              <p className="text-white text-xs font-bold">👑 Propriétaire</p>
              <p className="text-primary-100/60 text-[10px]">demo@letgodact.bj</p>
            </button>
            <button type="button" onClick={()=>{setEmail('caissier@letgodact.bj');setMdp('Caisse2026!')}} className="flex-1 bg-white/10 hover:bg-white/20 rounded-xl p-2 text-center transition-colors">
              <p className="text-white text-xs font-bold">🏪 Caissier</p>
              <p className="text-primary-100/60 text-[10px]">caissier@letgodact.bj</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
export default Login
