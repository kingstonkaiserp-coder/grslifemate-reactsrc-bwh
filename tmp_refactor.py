import re

with open('e:/smh_new/smh_react/smh_new/src/component/registration/patient_registration.js', 'r', encoding='utf-8') as f:
    code = f.read()

# Add showSideCard state
code = code.replace(
    'const [activeShortcut, setActiveShortcut] = useState(null);',
    'const [activeShortcut, setActiveShortcut] = useState(null);\n    const [showSideCard, setShowSideCard] = useState(false);'
)

# Extract Search Panel
search_panel_match = re.search(r'\{/\* ── Search Panel ── \*/\}(.*?)</Row>\s*</Form>\s*</div>\s*</div>', code, re.DOTALL)
if search_panel_match:
    search_panel_content = search_panel_match.group(1) + '</Row>\n                    </Form>\n'
    
    # Remove search panel from its original place
    code = code[:search_panel_match.start()] + code[search_panel_match.end():]
    
    print('Found search panel!')
    # We will inject Search Panel into the Revisit and New Registration form cards
    
    # REVISIT CARD
    # Find start of Revisit Card body
    revisit_body_match = re.search(r'<div className=\"pr-form-card-header revisit\">.*?<div className=\"pr-form-card-body\">', code, re.DOTALL)
    
    if revisit_body_match:
        injection_revisit = revisit_body_match.group(0) + '\n                            <div className=\"pr-search-section\" style={{ background: \"#f9fbfc\", padding: \"10px\", borderRadius: \"var(--radius-sm)\", marginBottom: \"15px\", border: \"1px solid var(--border)\" }}>\n                                <h6 style={{ fontSize: 13, fontWeight: 700, fontFamily: \"var(--font-head)\", color: \"var(--accent)\" }}>🔍 SEARCH PATIENT</h6>\n' + search_panel_content.replace('pr-search-inner', '').replace('{message.content && (\n                        <Alert className=\"pr-alert\" message={message.content} type={message.type} showIcon style={{ marginBottom: 10 }} />\n                    )}', '{message.content && <Alert className=\"pr-alert\" message={message.content} type={message.type} showIcon style={{ marginBottom: 10 }} />}') + '                            </div>\n'
        
        # Replace the match
        code = code[:revisit_body_match.start()] + injection_revisit + code[revisit_body_match.end():]
        print('Injected revisit search')
        
    # NEW REG CARD
    new_body_match = re.search(r'<div className=\"pr-form-card-header new-reg\">.*?<div className=\"pr-form-card-body\">', code, re.DOTALL)
    
    if new_body_match:
         injection_new = new_body_match.group(0) + '\n                            <div className=\"pr-search-section\" style={{ background: \"#f9fbfc\", padding: \"10px\", borderRadius: \"var(--radius-sm)\", marginBottom: \"15px\", border: \"1px solid var(--border)\" }}>\n                                <h6 style={{ fontSize: 13, fontWeight: 700, fontFamily: \"var(--font-head)\", color: \"var(--accent)\" }}>🔍 SEARCH PATIENT</h6>\n' + search_panel_content.replace('pr-search-inner', '').replace('{message.content && (\n                        <Alert className=\"pr-alert\" message={message.content} type={message.type} showIcon style={{ marginBottom: 10 }} />\n                    )}', '{message.content && <Alert className=\"pr-alert\" message={message.content} type={message.type} showIcon style={{ marginBottom: 10 }} />}') + '                            </div>\n'
         
         code = code[:new_body_match.start()] + injection_new + code[new_body_match.end():]
         print('Injected new search')

else:
    print('Search panel not found!')


# Create the side card layout for BOTH Revisit and New forms
# The ADDITIONAL PATIENT INFORMATION Block:

def process_form(form_text, form_type):
    # We find where `<Form` starts and ends within the card body
    # Then split it into `display: flex` container
    form_start = form_text.find('<Form form={form}')
    
    # Find ADDITIONAL PATIENT INFORMATION
    additional_info_start = form_text.find('<SectionDivider label=\"ADDITIONAL PATIENT INFORMATION\"')
    
    if additional_info_start == -1: 
        print('No additional info start for ' + form_type)
        return form_text
    
    visit_info_start = form_text.find('<SectionDivider label=\"VISIT INFORMATION\"')
    
    # Cut out the ADDITIONAL INFO
    additional_info_content = form_text[additional_info_start:visit_info_start]
    
    # We remove it from the main flow
    modified_text = form_text[:additional_info_start] + form_text[visit_info_start:]
    
    # Replace the `md={6} lg={6}` with `md={24} lg={24}` in the additional info so it stacks in the side panel
    additional_info_content = re.sub(r'md=\{\d+\}\s+lg=\{\d+\}', 'md={24} lg={24}', additional_info_content)
    additional_info_content = re.sub(r'xs=\{\d+\}\s+sm=\{\d+\}', 'xs={24} sm={24}', additional_info_content)
    additional_info_content = re.sub(r'span=\{\d+\}', 'span={24}', additional_info_content)
    
    # Find closing </Form> BUT we only want the LAST closing Form for THIS block
    form_close = modified_text.rfind('</Form>')
    
    # Wait, instead of wrapping inside `<Form>` we can wrap the whole `<Form` in Flex, but then the side card fields are not inside `<Form>`.
    # Wait, we need the side card inside `<Form>` so they are captured by Ant Design.
    # So we wrap inside the `<Form>` tags!
    
    # Where does the actual form structure start? Let's find `fs_tag_end`
    fs_tag_end = modified_text.find('>', form_start) + 1
    
    # Add Flex wrapper
    wrapped = modified_text[:fs_tag_end] + '\n<div style={{ display: \"flex\", gap: \"15px\" }}>\n<div style={{ flex: 1, overflow: \"hidden\" }}>\n' + modified_text[fs_tag_end:form_close]
    
    # Now build the side panel
    side_panel = f'''
                    </div>
                    {{showSideCard && (
                        <div style={{ width: \"320px\", flexShrink: 0, paddingLeft: \"15px\", borderLeft: \"1px solid var(--border)\", backgroundColor: \"var(--bg-section)\" }}>
                            {{/* ADDITIONAL PATIENT INFORMATION SIDE CARD */}}
                            {additional_info_content}
                        </div>
                    )}}
                </div>
    '''
    
    final_text = wrapped + side_panel + modified_text[form_close:]
    print('Processed form ' + form_type)
    return final_text

# Apply to Revisit
revisit_section_match = re.search(r'(<div className=\"pr-form-card-header revisit\">.*?</Form>\n                        </div>\n                    </div>)', code, re.DOTALL)
if revisit_section_match:
    new_revisit = process_form(revisit_section_match.group(1), 'revisit')
    code = code[:revisit_section_match.start()] + new_revisit + code[revisit_section_match.end():]
else:
    print('Failed revisit match')

# Apply to New
new_section_match = re.search(r'(<div className=\"pr-form-card-header new-reg\">.*?</Form>\n                        </div>\n                    </div>)', code, re.DOTALL)
if new_section_match:
    new_new = process_form(new_section_match.group(1), 'new')
    code = code[:new_section_match.start()] + new_new + code[new_section_match.end():]
else:
    print('Failed new match')

# Add the button to toggle the side card next to the header buttons or the submit actions
code = code.replace(
    'title=\"Reset form (Alt+R)\"',
    'title=\"Reset form (Alt+R)\"'
)

# Insert the toggle button next to the Reset button in form actions
toggle_button = '''
                                    <Button type="dashed" style={{ borderRadius: 'var(--radius-sm)', height: 40, borderColor: 'var(--accent)', color: 'var(--accent)' }} onClick={() => setShowSideCard(!showSideCard)}>
                                        {showSideCard ? 'Hide Optional Details' : 'Show Optional Details'}
                                    </Button>
'''
code = re.sub(r'(<Tooltip title=\"Reset form \(Alt\+R\)\">.*?<Button.*?onClick=\{\(\) => \{.*?\)\s*/>\s*</Tooltip>)', r'\1' + toggle_button, code, flags=re.DOTALL)


with open('e:/smh_new/smh_react/smh_new/src/component/registration/patient_registration.js', 'w', encoding='utf-8') as f:
    f.write(code)

print('Success')
