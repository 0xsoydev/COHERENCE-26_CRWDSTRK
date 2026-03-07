with open("components/landing/FeaturesSection.tsx", "r") as f:
    content = f.read()

# Fix header flex direction for mobile
content = content.replace(
    'className="flex items-start justify-between gap-8 mb-8 flex-shrink-0"',
    'className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 md:gap-8 mb-8 flex-shrink-0"'
)

# Adjust height to dvh for mobile safety
content = content.replace(
    'height: "100vh",',
    'height: "100dvh",'
)

# Adjust title clamp to prevent wrapping too early
content = content.replace(
    'text-[clamp(2.6rem,5.5vw,4.2rem)]',
    'text-[clamp(2rem,5.5vw,4.2rem)]'
)

# Adjust paragraph width on mobile
content = content.replace(
    'className="max-w-[210px] text-[0.8rem] text-slate-600 leading-relaxed pt-1 self-center"',
    'className="max-w-full md:max-w-[210px] text-[0.85rem] md:text-[0.8rem] text-slate-600 leading-relaxed pt-1 md:self-center"'
)

# The white cutout shape transition (corner illusion) is too wide or misaligned on mobile?
content = content.replace(
    'width: 120,',
    'width: "120px",'
)

with open("components/landing/FeaturesSection.tsx", "w") as f:
    f.write(content)
