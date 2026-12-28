(() => {
  const context = document.modelContext?.registerTool ? document.modelContext : navigator.modelContext
  if (!context?.registerTool) return
  const definition = JSON.parse(document.getElementById('movie-tool').textContent)
  const {name, description, inputSchema} = definition
  context.registerTool({
    name, description, inputSchema,
    annotations: {readOnlyHint:true},
    async execute(filters = {}) {
      for (const [key, value] of Object.entries(filters)) {
        const rule = inputSchema.properties[key]
        if (!Object.hasOwn(inputSchema.properties,key) || (rule.type === 'integer'
          ? !Number.isInteger(value) || value < rule.minimum || value > rule.maximum
          : typeof value !== 'string' || [...value].length > rule.maxLength)) {
          return {error:'Invalid movie filter. Check the input schema.'}
        }
      }
      const {title='',age=120,minutes=600,offset=0} = filters
      const matches = window.catalogue.filter(f => f.selection === 'pick' && f.age <= age &&
        f.min <= minutes && f.title.toLowerCase().includes(title.trim().toLowerCase()))
      const results = matches.slice(offset,offset+10).map(f => ({
        title:f.title, year:f.year, suggestedAge:f.age, minutes:f.min,
        summary:f.story, note:f.note, url:'https://movies.muhsinaire.com/films/'+f.slug+'/'
      }))
      return {total:matches.length,results}
    }
  })
})()
