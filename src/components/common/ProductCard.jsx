import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { useCart } from '../../context/CartContext'
import { optimizedImageUrl, optimizedImageSrcSet } from '../../utils/imageUrl'
export default function ProductCard({ product }) {
  const { addToCart } = useCart()
  const add = async () => {
    try {
      await addToCart(product)
      toast.success('Added to your cart')
    } catch {
      toast.error('Could not add this product')
    }
  }
  const image = product.image || product.images?.[0]
  return (
    <article className="softy-product">
      <div className="softy-product-image">
        <img
          src={optimizedImageUrl(image, { width: 560 })}
          srcSet={optimizedImageSrcSet(image, [320, 480, 560])}
          sizes="(max-width: 640px) 50vw, 320px"
          alt={product.name}
          loading="lazy"
        />
        {product.isNew && <span className="softy-badge">New</span>}
        {product.isBestSeller && !product.isNew && <span className="softy-badge">Best seller</span>}
      </div>
      <div className="softy-product-info">
        <h3>
          <Link className="softy-product-link" to={`/product/${product.slug || product._id}`}>
            {product.name}
          </Link>
        </h3>
        <div className="softy-product-bottom">
          <span>BDT {Number(product.price || 0).toLocaleString('en-BD')}</span>
          <button type="button" className="softy-add" onClick={add} aria-label={`Add ${product.name} to cart`}>
            <Plus size={17} />
          </button>
        </div>
      </div>
    </article>
  )
}
