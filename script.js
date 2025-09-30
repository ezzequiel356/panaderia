// Año dinámico
document.getElementById('year').textContent = new Date().getFullYear();

// Accesibilidad: permite activar las tarjetas con Enter/Espacio si se enfocan
for(const link of document.querySelectorAll('.go')){
    link.setAttribute('role','button');
    link.addEventListener('keydown', (e)=>{
    if(e.key === ' '){ e.preventDefault(); link.click(); }
    });
}

// Mejora UX: smooth scroll para anclas internas
document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', (e)=>{
    const id = a.getAttribute('href').slice(1);
    const el = document.getElementById(id);
    if(el){ e.preventDefault(); el.scrollIntoView({behavior:'smooth', block:'start'}); }
    })
})

// Prefetch ligero de páginas destino (si existieran en producción)
const prefetchHrefs = ['/pedidos.html','/almacen.html','/pago.html'];
if('requestIdleCallback' in window){
    requestIdleCallback(()=>{
    prefetchHrefs.forEach(href=>{
        const link = document.createElement('link');
        link.rel = 'prefetch'; link.href = href; link.as = 'document';
        document.head.appendChild(link);
    })
    })
}