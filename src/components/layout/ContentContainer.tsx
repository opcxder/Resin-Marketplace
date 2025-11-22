interface ContentContainerProps {
  children: React.ReactNode
  className?: string
}

export function ContentContainer({ children, className = '' }: ContentContainerProps) {
  return (
    <div className={`min-h-screen bg-[#F5F5F0] ${className}`}>
      <div className="container mx-auto px-4 py-8">
        <div className="bg-[#F9F9F5] rounded-lg shadow-sm p-6">
          {children}
        </div>
      </div>
    </div>
  )
} 