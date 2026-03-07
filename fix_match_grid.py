with open("app/(app)/match/page.tsx", "r") as f:
    content = f.read()

# For the dashboard stats block, replace flex gap-8 with a wrapping container on narrow screens
content = content.replace(
    '<div className="flex items-center gap-8">',
    '<div className="flex flex-wrap items-center gap-4 md:gap-8">'
)

with open("app/(app)/match/page.tsx", "w") as f:
    f.write(content)
