import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'

const FAVORITES_KEY = 'productExplorerFavorites'

const getFavorites = () => {
  try {
    const stored = localStorage.getItem(FAVORITES_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

const saveFavorites = (favorites) => {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
  } catch {
    // ignore write errors
  }
}

const ProductDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!id) return

    const favorites = getFavorites()
    setAdded(favorites.some((item) => item.id === Number(id)))

    fetch(`https://fakestoreapi.com/products/${id}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Product not found')
        }
        return response.json()
      })
      .then((data) => {
        setProduct(data)
      })
      .catch((err) => {
        setError(err.message || 'Unable to load product')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [id])

  const handleAddToFavorites = () => {
    if (!product) return

    const favorites = getFavorites()
    const already = favorites.some((item) => item.id === product.id)
    const updatedFavorites = already ? favorites : [...favorites, product]
    saveFavorites(updatedFavorites)
    setAdded(true)
    navigate('/favorites')
  }

  if (loading) {
    return <div className="status-message">Loading product…</div>
  }

  if (error) {
    return <div className="status-message error">{error}</div>
  }

  return (
    <section className="product-detail-page">
      <div className="product-detail-card">
        <div className="detail-image">
          <img src={product.image} alt={product.title} />
        </div>
        <div className="detail-body">
          <Link to="/" className="detail-back-link detail-back-top">
            ← Back to products
          </Link>
          <div className="detail-meta">
            <span className="detail-category">{product.category}</span>
            <span className="detail-price">
              {new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
              }).format(product.price)}
            </span>
          </div>
          <h1>{product.title}</h1>
          <p>{product.description}</p>
          <button
            type="button"
            className="favorites-button"
            onClick={handleAddToFavorites}
          >
            {added ? 'View Favorites' : 'Add to Favorites'}
          </button>
        </div>
      </div>
    </section>
  )
}

export default ProductDetails
