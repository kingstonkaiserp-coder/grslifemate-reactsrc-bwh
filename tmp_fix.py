with open('src/component/registration/patient_registration.js', 'r', encoding='utf-8') as f:
    code = f.read()

# Fix the style={{... JSX error
code = code.replace(
    '<div style={ width: "320px", flexShrink: 0, paddingLeft: "15px", borderLeft: "1px solid var(--border)", backgroundColor: "var(--bg-section)" }>',
    '<div style={{ width: "320px", flexShrink: 0, paddingLeft: "15px", borderLeft: "1px solid var(--border)", backgroundColor: "var(--bg-section)" }}>'
)

# Insert toggle button
if 'Hide Optional Details' not in code and 'Hide Additional Config' not in code:
    print('Injecting toggle button')
    # Let's insert it inside the pr-actions div, right after the Tooltip
    replacement = '</Tooltip>\n                                    <Button type="dashed" style={{ borderRadius: "var(--radius-sm)", height: 40, borderColor: "var(--accent)", color: "var(--accent)" }} onClick={() => setShowSideCard(!showSideCard)}>\n                                        {showSideCard ? "Hide Additional Config" : "Show Additional Config"}\n                                    </Button>'
    code = code.replace('</Tooltip>\n                                </div>', replacement + '\n                                </div>')

with open('src/component/registration/patient_registration.js', 'w', encoding='utf-8') as f:
    f.write(code)

print('Syntax fixed')
