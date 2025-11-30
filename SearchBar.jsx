import React, { useState } from 'react'
import { Search, Filter } from 'lucide-react'

const SearchBar = ({ onSearch, onFilter }) => {
  const [query, setQuery] = useState('')
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    onSearch?.(query)
  }

  const handleFilter = (type) => {
    onFilter?.(type)
    setIsFilterOpen(false)
  }

  return (
    <div className="max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative">
          <Search className="absolute left-sm top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
          <input
            type="text"
            placeholder="Search for apps, games, and creators..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input pl-sm pr-24"
          />
          <div className="absolute right-sm top-1/2 transform -translate-y-1/2 flex gap-xs">
            <button
              type="button"
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="p-sm hover:bg-neutral-800 rounded-sm transition-colors"
            >
              <Filter className="w-5 h-5 text-neutral-400" />
            </button>
            <button
              type="submit"
              className="btn btn-primary px-md"
            >
              Search
            </button>
          </div>
        </div>
      </form>

      {/* Filter Dropdown */}
      {isFilterOpen && (
        <div className="absolute top-full left-0 right-0 mt-sm bg-neutral-900 border border-neutral-800 rounded-sm p-md z-10">
          <h4 className="text-label mb-sm">Filter by Type:</h4>
          <div className="flex flex-wrap gap-sm">
            <button
              onClick={() => handleFilter('all')}
              className="badge badge-success"
            >
              All
            </button>
            <button
              onClick={() => handleFilter('app')}
              className="badge"
            >
              Apps
            </button>
            <button
              onClick={() => handleFilter('game')}
              className="badge"
            >
              Games
            </button>
            <button
              onClick={() => handleFilter('tool')}
              className="badge"
            >
              Tools
            </button>
            <button
              onClick={() => handleFilter('utility')}
              className="badge"
            >
              Utilities
            </button>
          </div>
          
          <h4 className="text-label mb-sm mt-md">Filter by Category:</h4>
          <div className="flex flex-wrap gap-sm">
            <button
              onClick={() => handleFilter('productivity')}
              className="badge"
            >
              Productivity
            </button>
            <button
              onClick={() => handleFilter('entertainment')}
              className="badge"
            >
              Entertainment
            </button>
            <button
              onClick={() => handleFilter('education')}
              className="badge"
            >
              Education
            </button>
            <button
              onClick={() => handleFilter('social')}
              className="badge"
            >
              Social
            </button>
            <button
              onClick={() => handleFilter('business')}
              className="badge"
            >
              Business
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default SearchBar