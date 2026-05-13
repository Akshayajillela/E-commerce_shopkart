import { FiStar } from 'react-icons/fi'
import { FaStar, FaStarHalfAlt } from 'react-icons/fa'

export default function StarRating({ rating = 0, numReviews, size = 'sm', showCount = true }) {
  const full  = Math.floor(rating)
  const half  = rating % 1 >= 0.5 ? 1 : 0
  const empty = 5 - full - half
  const textSize = size === 'sm' ? 'text-sm' : 'text-base'

  return (
    <div className="flex items-center gap-1">
      <div className="flex text-amazon-orange" aria-label={`${rating} out of 5 stars`}>
        {[...Array(full)].map((_, i) => <FaStar key={`f${i}`} className={textSize} />)}
        {half === 1 && <FaStarHalfAlt className={textSize} />}
        {[...Array(empty)].map((_, i) => <FiStar key={`e${i}`} className={`${textSize} text-gray-300`} />)}
      </div>
      {showCount && numReviews !== undefined && (
        <span className="text-xs text-blue-600 hover:underline cursor-pointer">
          ({numReviews.toLocaleString()})
        </span>
      )}
    </div>
  )
}
