import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { useProduitsStore } from '../../stores/useProduitsStore'
import { toast } from '../ui/Toast'
import type { Produit } from '../../types'

const schema = z.object({
  nom: z.string().min(2,'Nom requis'),
  categorie: z.string().min(1,'Catégorie requise'),
  prixVente: z.coerce.number().positive('Prix vente doit être positif'),
  prixAchat: z.coerce.number().positive('Prix achat doit être positif'),
  stock: z.coerce.number().int().min(0,'Stock ne peut pas être négatif'),
  stockMin: z.coerce.number().int().min(0,'Requis'),
  unite: z.string().min(1,'Requis'),
  emoji: z.string().optional(),
  codeBarres: z.string().optional(),
}).refine(d => d.prixVente > d.prixAchat, { message:'Prix vente > prix achat', path:['prixVente'] })

type FormData = z.infer<typeof schema>
const UNITES = ['pièce','kg','litre','boîte','bouteille','sachet','flacon','plaquette','autre']
const CATEGORIES = ['Boissons','Boulangerie','Épicerie','Hygiène','Divers','Électronique','Vêtements','Alimentation']

interface Props { isOpen:boolean; onClose:()=>void; produit?:Produit|null }
export const ModalProduit: React.FC<Props> = ({ isOpen, onClose, produit }) => {
  const { ajouterProduit, modifierProduit } = useProduitsStore()
  const { register, handleSubmit, reset, watch, formState:{errors,isSubmitting} } = useForm<FormData>({ resolver: zodResolver(schema) })
  const pv = watch('prixVente')||0; const pa = watch('prixAchat')||0
  const marge = pa > 0 ? ((pv - pa) / pa * 100).toFixed(1) : '0'

  useEffect(() => {
    if (isOpen) {
      reset(produit ? { nom:produit.nom, categorie:produit.categorie, prixVente:produit.prixVente, prixAchat:produit.prixAchat, stock:produit.stock, stockMin:produit.stockMin, unite:produit.unite, emoji:produit.emoji??'', codeBarres:produit.codeBarres??'' }
        : { nom:'', categorie:'', prixVente:0, prixAchat:0, stock:0, stockMin:5, unite:'pièce', emoji:'', codeBarres:'' })
    }
  }, [isOpen, produit, reset])

  const onSubmit = async (data: FormData) => {
    if (produit) {
      modifierProduit(produit.id, { ...data, actif: produit.actif })
      toast.succes('Produit modifié')
    } else {
      ajouterProduit({ ...data, actif: true, emoji: data.emoji||undefined, codeBarres: data.codeBarres||undefined })
      toast.succes('Produit ajouté')
    }
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={produit ? 'Modifier le produit' : 'Nouveau produit'} size="md">
      <form onSubmit={handleSubmit(onSubmit)} className="p-5 flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2"><Input label="Nom du produit" {...register('nom')} error={errors.nom?.message} required/></div>
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-1 block">Catégorie <span className="text-danger">*</span></label>
            <select {...register('categorie')} className="w-full h-12 px-3.5 rounded-xl border border-gray-300 bg-white text-sm focus:outline-none focus:border-primary-500">
              <option value="">Sélectionner...</option>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            {errors.categorie && <p className="text-xs text-danger mt-1">{errors.categorie.message}</p>}
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-1 block">Unité <span className="text-danger">*</span></label>
            <select {...register('unite')} className="w-full h-12 px-3.5 rounded-xl border border-gray-300 bg-white text-sm focus:outline-none focus:border-primary-500">
              {UNITES.map(u => <option key={u}>{u}</option>)}
            </select>
          </div>
          <div><Input label="Prix de vente" type="number" suffix="FCFA" {...register('prixVente')} error={errors.prixVente?.message} required inputMode="numeric"/></div>
          <div><Input label="Prix d'achat" type="number" suffix="FCFA" {...register('prixAchat')} error={errors.prixAchat?.message} required inputMode="numeric"/></div>
        </div>
        {pv > 0 && pa > 0 && (
          <div className={`rounded-xl p-3 text-center text-sm font-semibold border ${Number(marge)>=30?'bg-green-50 border-green-200 text-success':Number(marge)>=15?'bg-orange-50 border-orange-200 text-warning':'bg-red-50 border-red-200 text-danger'}`}>
            Marge : {marge}% {Number(marge)<15?'⚠️ Faible':Number(marge)>=30?'✅ Bonne':''}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Input label="Stock initial" type="number" min="0" {...register('stock')} error={errors.stock?.message} inputMode="numeric"/>
          <Input label="Stock minimum alerte" type="number" min="0" {...register('stockMin')} error={errors.stockMin?.message} inputMode="numeric"/>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Emoji (optionnel)" placeholder="🥤" {...register('emoji')}/>
          <Input label="Code-barres" placeholder="Scan ou saisie" {...register('codeBarres')}/>
        </div>
        <div className="flex gap-3 pt-2">
          <Button variant="secondary" fullWidth onClick={onClose} type="button">Annuler</Button>
          <Button variant="primary" fullWidth type="submit" loading={isSubmitting}>{produit?'Enregistrer':'Ajouter le produit'}</Button>
        </div>
      </form>
    </Modal>
  )
}
export default ModalProduit
