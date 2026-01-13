import { Search, X } from 'lucide-react'
import { Input, Button } from '@/components/atoms'
import { useSearchBar } from './useSearchBar'

export function SearchBar() {
  const { inputValue, handleChange, handleClear } = useSearchBar()

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
      <Input
        value={inputValue}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Buscar tareas..."
        className="pl-10 pr-10"
      />
      {inputValue && (
        <Button
          variant="ghost"
          size="sm"
          onClick={handleClear}
          className="absolute right-1 top-1/2 -translate-y-1/2 p-1.5"
        >
          <X className="w-4 h-4" />
        </Button>
      )}
    </div>
  )
}
