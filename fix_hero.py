import re

with open("components/landing/HeroSection.tsx", "r") as f:
    content = f.read()

# Make circular badge hidden on mobile
content = content.replace(
    'className="absolute left-[-20px] top-[46%] w-24 h-24',
    'className="hidden md:flex absolute left-[-20px] top-[46%] w-24 h-24'
)

# Make "the future is now" badge hidden on mobile
content = content.replace(
    'className="absolute right-[38%] top-[54%] flex items-center',
    'className="hidden lg:flex absolute right-[38%] top-[54%] items-center'
)

# Make resources list hidden on mobile
content = content.replace(
    'className="absolute right-8 top-[38%] flex flex-col',
    'className="hidden xl:flex absolute right-8 top-[38%] flex-col'
)

# Make doctor card hidden on mobile
content = content.replace(
    'className="absolute bottom-16 left-8 bg-white/90',
    'className="hidden lg:block absolute bottom-16 left-8 bg-white/90'
)

# Make social icons hidden on mobile
content = content.replace(
    'className="absolute bottom-6 left-8 flex items-center',
    'className="hidden md:flex absolute bottom-6 left-8 items-center'
)

# Make feature cards hidden on mobile
content = content.replace(
    'className="absolute bottom-12 right-6 flex flex-col',
    'className="hidden lg:flex absolute bottom-12 right-6 flex-col'
)

# Make bottom right expand icon hidden on mobile
content = content.replace(
    'className="absolute bottom-4 right-4 w-8 h-8',
    'className="hidden md:flex absolute bottom-4 right-4 w-8 h-8'
)

# Adjust border inset on mobile
content = content.replace(
    'className="pointer-events-none absolute inset-5 z-40 rounded-2xl border-[6px] border-white"',
    'className="pointer-events-none absolute inset-3 md:inset-5 z-40 rounded-[1rem] md:rounded-2xl border-[4px] md:border-[6px] border-white"'
)

# Adjust headline max-width for mobile
content = content.replace(
    'className="relative mt-4 px-10 max-w-[750px]"',
    'className="relative mt-4 px-6 md:px-10 max-w-[750px] z-10"'
)
content = content.replace(
    'className="relative mt-28 ml-10 flex',
    'className="relative mt-24 md:mt-28 ml-6 md:ml-10 flex'
)
content = content.replace(
    'className="relative mt-4 ml-10 max-w-[220px]',
    'className="relative mt-4 ml-6 md:ml-10 max-w-[220px]'
)

with open("components/landing/HeroSection.tsx", "w") as f:
    f.write(content)
