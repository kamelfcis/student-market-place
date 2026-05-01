import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, X, Image, Tag, DollarSign, FileText, Layers, ArrowLeft, Save, Sparkles } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Textarea } from '../components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Badge } from '../components/ui/badge'
import { productsApi, categoriesApi } from '../services/api'
import toast from 'react-hot-toast'

export default function CreateProductPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = !!id

  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [imageUrl, setImageUrl] = useState('')
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    category_id: '',
    status: 'active',
    images: [],
  })

  useEffect(() => {
    categoriesApi.getAll().then((r) => setCategories(r.data.data || [])).catch(() => {})
    if (isEdit) {
      productsApi.getOne(id).then((r) => {
        const p = r.data.data
        setForm({
          title: p.title || '',
          description: p.description || '',
          price: p.price?.toString() || '',
          category_id: p.category_id?.toString() || '',
          status: p.status || 'active',
          images: p.images?.map((i) => i.image_url) || [],
        })
      }).catch(() => { toast.error('Failed to load product'); navigate('/products') })
    }
  }, [id])

  const addImage = () => {
    if (!imageUrl.trim()) return
    if (form.images.length >= 5) { toast.error('Max 5 images'); return }
    if (form.images.includes(imageUrl.trim())) { toast.error('Image already added'); return }
    setForm({ ...form, images: [...form.images, imageUrl.trim()] })
    setImageUrl('')
  }

  const removeImage = (i) => {
    const imgs = [...form.images]
    imgs.splice(i, 1)
    setForm({ ...form, images: imgs })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) { toast.error('Title is required'); return }
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0) { toast.error('Enter a valid price'); return }

    setLoading(true)
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      category_id: form.category_id ? Number(form.category_id) : undefined,
      images: form.images,
      ...(isEdit && { status: form.status }),
    }

    try {
      if (isEdit) {
        await productsApi.update(id, payload)
        toast.success('Product updated!')
        navigate(`/products/${id}`)
      } else {
        const res = await productsApi.create(payload)
        toast.success('Product listed!')
        navigate(`/products/${res.data.data.id}`)
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen pt-16 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-text-muted hover:text-text-primary transition-colors mb-6">
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary-dark to-violet flex items-center justify-center shadow-glow">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <h1 className="font-display font-bold text-3xl text-text-primary">
              {isEdit ? 'Edit Listing' : 'Create Listing'}
            </h1>
          </div>
          <p className="text-text-secondary ml-13">
            {isEdit ? 'Update your product details' : 'Fill in the details to list your item on UniMarket'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title & Price */}
          <div className="glass-card rounded-2xl p-6 space-y-5">
            <h2 className="font-display font-semibold text-text-primary flex items-center gap-2">
              <Tag className="h-4 w-4 text-primary" />
              Basic Info
            </h2>

            <div className="space-y-1.5">
              <Label htmlFor="title">Title <span className="text-red-400">*</span></Label>
              <Input
                id="title"
                placeholder="e.g. MacBook Pro 2020, Calculus Textbook..."
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                maxLength={255}
              />
              <p className="text-xs text-text-muted text-right">{form.title.length}/255</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="price">Price (USD) <span className="text-red-400">*</span></Label>
              <div className="relative">
                <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
                <Input
                  id="price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="category">Category</Label>
              <Select
                value={form.category_id}
                onValueChange={(v) => setForm({ ...form, category_id: v })}
              >
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select a category (optional)" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id.toString()}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {isEdit && (
              <div className="space-y-1.5">
                <Label htmlFor="status">Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active (Available)</SelectItem>
                    <SelectItem value="sold">Sold</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display font-semibold text-text-primary flex items-center gap-2">
              <FileText className="h-4 w-4 text-cyan" />
              Description
            </h2>
            <Textarea
              placeholder="Describe the item — condition, specs, reason for selling, anything buyers should know..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={5}
            />
          </div>

          {/* Images */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display font-semibold text-text-primary flex items-center gap-2">
              <Image className="h-4 w-4 text-violet" />
              Images
              <span className="text-text-muted text-sm font-normal ml-1">({form.images.length}/5)</span>
            </h2>
            <p className="text-xs text-text-muted">Add image URLs (from Unsplash, Imgur, etc.)</p>

            <div className="flex gap-2">
              <Input
                placeholder="https://example.com/image.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addImage())}
                className="flex-1"
              />
              <Button type="button" variant="outline" size="icon" onClick={addImage}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {form.images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {form.images.map((url, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative group rounded-xl overflow-hidden aspect-square bg-bg-card"
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.style.opacity = '0.3' }} />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors" />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute top-2 right-2 h-7 w-7 rounded-full bg-red-500/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    {i === 0 && (
                      <div className="absolute bottom-2 left-2">
                        <Badge variant="default" className="text-xs">Cover</Badge>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="flex gap-3">
            <Button type="button" variant="ghost" className="flex-1" onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button type="submit" size="lg" variant="cyber" className="flex-1 gap-2" disabled={loading}>
              {loading ? (
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                <>
                  <Save className="h-5 w-5" />
                  {isEdit ? 'Save Changes' : 'List Item'}
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
