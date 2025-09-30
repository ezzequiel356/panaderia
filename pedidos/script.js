// Estado en memoria
const pedidos = [];
let autoId = 1;

// Utilidades
const $ = sel => document.querySelector(sel);
const el = (tag, attrs={}, children=[])=>{
    const n = document.createElement(tag);
    Object.entries(attrs).forEach(([k,v])=>{
    if(k==='class') n.className = v;
    else if(k==='html') n.innerHTML = v;
    else n.setAttribute(k,v);
    });
    children.forEach(c => n.appendChild(c));
    return n;
};

const contadorChip = ()=>{
    const c = pedidos.length;
    $("#contador span:last-child").textContent = `${c} pedido${c!==1?'s':''} cargado${c!==1?'s':''}`;
    $("#chipCount").textContent = `${c} pedido${c!==1?'s':''}`;
};

const form = $("#formPedido");
form.addEventListener("submit", (e)=>{
    e.preventDefault();
    const data = new FormData(form);
    const obj = {
    id: autoId++,
    nombre: (data.get('nombre')||'').trim(),
    producto: (data.get('producto')||'').trim(),
    cantidad: Number(data.get('cantidad')||1),
    fecha: data.get('fecha') || '',
    responsable: (data.get('responsable')||'').trim(),
    estado: 'Pendiente'
    };
    if(!obj.nombre || !obj.producto || !obj.cantidad || !obj.fecha || !obj.responsable){
    alert("Completa todos los campos.");
    return;
    }
    pedidos.push(obj);
    form.reset();
    contadorChip();
    renderListaPagina();
    if($("#tablaContainer table")) renderTabla(); // si modal ya abierto
});

$("#limpiar").addEventListener("click", ()=> form.reset());

// ----- Sección Detalles: lista en página -----
function renderListaPagina(){
    const cont = $("#listaPagina");
    cont.innerHTML = "";
    if(pedidos.length===0){
    cont.appendChild(el('div', {class:'empty', html:'No hay pedidos cargados.'}));
    return;
    }
    const tbl = el('table', {class:'table', 'aria-label':'Pedidos en página'});
    const thead = el('thead', {}, [el('tr', {}, [
    el('th', {html:'ID'}), el('th', {html:'Cliente'}), el('th', {html:'Producto'}),
    el('th', {html:'Cant.'}), el('th', {html:'Entrega'}), el('th', {html:'Responsable'}), el('th', {html:'Estado'})
    ])]);
    const tbody = el('tbody');
    pedidos.forEach(p=>{
    tbody.appendChild(el('tr', {}, [
        el('td', {html:String(p.id)}),
        el('td', {html:p.nombre}),
        el('td', {html:p.producto}),
        el('td', {html:String(p.cantidad)}),
        el('td', {html:p.fecha}),
        el('td', {html:p.responsable}),
        el('td', {html:`<span class="chip"><span class="dot"></span> ${p.estado}</span>`})
    ]));
    });
    tbl.append(thead, tbody);
    cont.appendChild(tbl);
}
$("#verEnPagina").addEventListener("click", renderListaPagina);

// ----- Modal / Analizar pedidos -----
const backdrop = $("#backdrop");
const abrirModal = ()=>{ backdrop.style.display='flex'; renderTabla(); };
const cerrarModal = ()=>{ backdrop.style.display='none'; };
$("#abrirModal").addEventListener("click", abrirModal);
$("#cerrarModal").addEventListener("click", cerrarModal);
backdrop.addEventListener("click", (e)=>{ if(e.target===backdrop) cerrarModal(); });

function renderTabla(){
    contadorChip();
    const cont = $("#tablaContainer");
    cont.innerHTML = "";
    if(pedidos.length===0){
    cont.appendChild(el('div',{class:'empty', id:'vacioMsg', html:'No hay pedidos cargados todavía.'}));
    return;
    }
    const tbl = el('table', {class:'table'});
    const thead = el('thead', {}, [el('tr', {}, [
    el('th',{html:'ID', style:'width:64px;'}),
    el('th',{html:'Cliente'}),
    el('th',{html:'Producto'}),
    el('th',{html:'Cant.'}),
    el('th',{html:'Entrega'}),
    el('th',{html:'Responsable'}),
    el('th',{html:'Estado'}),
    el('th',{html:'Acciones', style:'width:120px;'})
    ])]);
    const tbody = el('tbody');

    pedidos.forEach(p=>{
    const tr = el('tr');
    const tdId = el('td', {html:String(p.id)});
    const tdNombre = el('td', {html:`<div class="editable" contenteditable="true" data-field="nombre">${p.nombre}</div>`});
    const tdProducto = el('td', {html:`<div class="editable" contenteditable="true" data-field="producto">${p.producto}</div>`});
    const tdCantidad = el('td', {html:`<div class="editable" contenteditable="true" data-field="cantidad">${p.cantidad}</div>`});
    const tdFecha = el('td', {html:`<div class="editable" contenteditable="true" data-field="fecha">${p.fecha}</div>`});
    const tdResp = el('td', {html:`<div class="editable" contenteditable="true" data-field="responsable">${p.responsable}</div>`});
    const tdEstado = el('td', {html:`<div class="editable" contenteditable="true" data-field="estado">${p.estado}</div>`});
    const tdAcc = el('td');

    const btnDel = el('button', {class:'btn danger', type:'button'}, []);
    btnDel.textContent = "Eliminar";
    btnDel.addEventListener('click', ()=>{
        const idx = pedidos.findIndex(x=>x.id===p.id);
        if(idx>-1){ pedidos.splice(idx,1); renderTabla(); renderListaPagina(); contadorChip(); }
    });

    tdAcc.appendChild(btnDel);
    tr.append(tdId, tdNombre, tdProducto, tdCantidad, tdFecha, tdResp, tdEstado, tdAcc);
    tbody.appendChild(tr);

    // Guardado en blur
    tr.querySelectorAll('.editable').forEach(ed=>{
        ed.addEventListener('blur', ()=>{
        const field = ed.dataset.field;
        let val = ed.textContent.trim();
        if(field==='cantidad'){
            const n = Number(val);
            if(!Number.isFinite(n) || n<1){ alert('Cantidad inválida'); ed.textContent = String(p.cantidad); return; }
            p.cantidad = n;
        }else{
            p[field] = val || p[field];
        }
        renderListaPagina();
        });
    });
    });

    tbl.append(thead, tbody);
    cont.appendChild(tbl);
}

// Exportar / Vaciar
$("#exportar").addEventListener("click", ()=>{
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(pedidos, null, 2));
    const a = document.createElement('a');
    a.setAttribute('href', dataStr);
    a.setAttribute('download', 'pedidos.json');
    document.body.appendChild(a);
    a.click();
    a.remove();
});

$("#vaciar").addEventListener("click", ()=>{
    if(pedidos.length===0) return;
    if(confirm("¿Vaciar todos los pedidos en memoria? Esta acción no se puede deshacer.")){
    pedidos.splice(0, pedidos.length);
    renderTabla(); renderListaPagina(); contadorChip();
    }
});

// Navegación tabs (simple highlight)
const tabLinks = document.querySelectorAll('.tabs a');
const highlightTabs = ()=>{
    const hash = location.hash || '#agregar';
    tabLinks.forEach(a=> a.classList.toggle('active', a.getAttribute('href')===hash));
};
window.addEventListener('hashchange', highlightTabs);
highlightTabs();