const key = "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";
fetch('https://api.groq.com/openai/v1/models', {
  headers: { 'Authorization': 'Bearer ' + key }
})
.then(r => r.json())
.then(d => {
  if (d.data) {
    console.log(d.data.map(m => m.id));
  } else {
    console.log("Error:", d);
  }
})
.catch(console.error);

