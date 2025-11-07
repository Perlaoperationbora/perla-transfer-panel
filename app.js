// Perla Dental Operation - client-side app (localStorage)
(function(){
  const STORAGE_KEY = 'perla_transfers_v1';
  let transfers = [];

  // Elements
  const loginScreen = document.getElementById('login-screen');
  const panel = document.getElementById('panel');
  const loginBtn = document.getElementById('loginBtn');
  const usernameIn = document.getElementById('username');
  const passwordIn = document.getElementById('password');

  const newBtn = document.getElementById('newBtn');
  const tbody = document.getElementById('tbody');
  const modal = document.getElementById('modal');
  const form = document.getElementById('form');
  const modalTitle = document.getElementById('modalTitle');
  const cancelBtn = document.getElementById('cancelBtn');

  const exportBtn = document.getElementById('exportBtn');
  const importInput = document.getElementById('importInput');
  const search = document.getElementById('search');
  const statusFilter = document.getElementById('statusFilter');
  const dateFilter = document.getElementById('dateFilter');
  const fileInput = document.getElementById('fileInput');
  const attachmentsDiv = document.getElementById('attachments');

  // Form fields
  const fields = ['operationTime','pickUpTime','transferType','flightNo','guestName','fromField','toField','pax','vehicleType','guide','notes'];
  const getField = id => document.getElementById(id);

  let editingId = null;

  // init
  function load(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      transfers = raw ? JSON.parse(raw) : [];
    }catch(e){ transfers = []; }
    render();
  }

  function save(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transfers));
  }

  function login(){
    const u = usernameIn.value.trim();
    const p = passwordIn.value;
    if(u==='perla' && p==='1234'){
      loginScreen.classList.add('hidden');
      panel.classList.remove('hidden');
      load();
    }else{
      alert('Hatalı kullanıcı/şifre');
    }
  }
  loginBtn.addEventListener('click', login);
  passwordIn.addEventListener('keyup', e => { if(e.key==='Enter') login(); });

  // helpers
  function uid(){ return Date.now() + Math.floor(Math.random()*9999); }
  function fmt(dt){ if(!dt) return ''; try{ return new Date(dt).toLocaleString(); }catch{return dt;} }

  function render(){
    tbody.innerHTML = '';
    const q = (search.value||'').toLowerCase().trim();
    const st = statusFilter.value;
    const df = dateFilter.value;

    const filtered = transfers.filter(t=>{
      if(st!=='All' && t.status!==st) return false;
      if(df){
        const opDate = (t.operationTime||'').slice(0,10);
        if(opDate !== df) return false;
      }
      if(q){
        return ['transferType','flightNo','guestName','fromField','toField','vehicleType','guide','notes'].some(k=>(t[k]||'').toLowerCase().includes(q));
      }
      return true;
    });

    filtered.forEach(t=>{
      const tr = document.createElement('tr');
      tr.className = 'bg-' + (t.status || 'Planned');
      tr.innerHTML = `
        <td>${fmt(t.operationTime)}</td>
        <td>${fmt(t.pickUpTime)}</td>
        <td>${escapeHtml(t.transferType)}</td>
        <td>${escapeHtml(t.flightNo)}</td>
        <td>${escapeHtml(t.guestName)}</td>
        <td>${escapeHtml(t.fromField)}</td>
        <td>${escapeHtml(t.toField)}</td>
        <td>${escapeHtml(t.pax)}</td>
        <td>${escapeHtml(t.vehicleType)}</td>
        <td>${escapeHtml(t.guide)}</td>
        <td>${escapeHtml(t.notes)}</td>
        <td>${(t.attachments||[]).length>0 ? (t.attachments.length + ' adet') : '-'}</td>
        <td>
          <button class="btn small" data-action="edit" data-id="${t.id}">Düzenle</button>
          <button class="btn small" data-action="delete" data-id="${t.id}">Sil</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    // attach actions
    tbody.querySelectorAll('button').forEach(b=>{
      b.addEventListener('click', (e)=>{
        const id = b.dataset.id;
        if(b.dataset.action==='edit') openEdit(id);
        if(b.dataset.action==='delete') removeRow(id);
      });
    });
  }

  function escapeHtml(s){ if(!s) return ''; return String(s).replace(/[&<>"']/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; }); }

  // new / edit
  newBtn.addEventListener('click', ()=>{
    editingId = null;
    modalTitle.textContent = 'Yeni Transfer';
    form.reset();
    attachmentsDiv.innerHTML = '';
    // default status
    if(getField('pax')) getField('pax').value = 1;
    showModal();
  });

  function showModal(){ modal.classList.remove('hidden'); }
  function hideModal(){ modal.classList.add('hidden'); }

  function openEdit(id){
    const row = transfers.find(t=>String(t.id)===String(id));
    if(!row) return;
    editingId = row.id;
    modalTitle.textContent = 'Transfer Düzenle';
    fields.forEach(f=>{
      const el = getField(f);
      if(!el) return;
      if(f==='pax') el.value = row[f] || 1;
      else el.value = row[f] || '';
    });
    // set datetime inputs if stored as ISO
    if(row.operationTime) getField('operationTime').value = row.operationTime;
    if(row.pickUpTime) getField('pickUpTime').value = row.pickUpTime;
    // attachments
    attachmentsDiv.innerHTML = '';
    (row.attachments||[]).forEach((a, idx)=>{
      const d = document.createElement('div');
      d.className = 'attach-item';
      d.innerHTML = `<a href="${a.dataUrl}" target="_blank">${a.name}</a> <button class="btn small" data-idx="${idx}">Sil</button>`;
      attachmentsDiv.appendChild(d);
      d.querySelector('button').addEventListener('click', ()=>{
        row.attachments.splice(idx,1);
        openEdit(id); // refresh
      });
    });
    showModal();
  }

  cancelBtn.addEventListener('click', ()=>{
    hideModal();
    editingId = null;
  });

  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const obj = {};
    fields.forEach(f=>{
      obj[f] = (getField(f) && getField(f).value) || '';
    });
    // set status default
    obj.status = obj.status || 'Planned';
    // ensure datetimes are kept (operationTime, pickUpTime)
    obj.operationTime = getField('operationTime').value || obj.operationTime || '';
    obj.pickUpTime = getField('pickUpTime').value || obj.pickUpTime || '';
    // attachments handled during file read
    if(editingId){
      const idx = transfers.findIndex(t=>t.id===editingId);
      if(idx>=0){
        // keep existing attachments if any
        obj.id = editingId;
        obj.attachments = (transfers[idx].attachments || []).slice();
        obj.status = transfers[idx].status || 'Planned';
        transfers[idx] = Object.assign({}, transfers[idx], obj);
      }
    }else{
      obj.id = uid();
      obj.attachments = [];
      obj.status = 'Planned';
      transfers.unshift(obj);
    }
    save();
    render();
    hideModal();
    editingId = null;
  });

  // file handling
  fileInput && fileInput.addEventListener('change', (e)=>{
    const f = e.target.files && e.target.files[0];
    if(!f) return;
    const reader = new FileReader();
    reader.onload = function(ev){
      const dataUrl = ev.target.result;
      // if editing, add to that record's attachments preview
      if(editingId){
        const row = transfers.find(t=>t.id===editingId);
        if(row){
          row.attachments = row.attachments || [];
          row.attachments.push({name: f.name, dataUrl});
          // refresh edit modal
          openEdit(editingId);
        }
      }else{
        // if creating new (not saved yet), temporarily store in form's dataset
        const temp = JSON.parse(sessionStorage.getItem('perla_temp_attach') || '[]');
        temp.push({name: f.name, dataUrl});
        sessionStorage.setItem('perla_temp_attach', JSON.stringify(temp));
        // update attachmentsDiv
        attachmentsDiv.innerHTML = '';
        temp.forEach((a, idx)=>{
          const d = document.createElement('div');
          d.className = 'attach-item';
          d.innerHTML = `<a href="${a.dataUrl}" target="_blank">${a.name}</a> <button class="btn small" data-idx="${idx}">Sil</button>`;
          attachmentsDiv.appendChild(d);
          d.querySelector('button').addEventListener('click', ()=>{
            const tmp = JSON.parse(sessionStorage.getItem('perla_temp_attach')||'[]');
            tmp.splice(idx,1);
            sessionStorage.setItem('perla_temp_attach', JSON.stringify(tmp));
            // refresh view
            fileInput.dispatchEvent(new Event('change'));
          });
        });
      }
    };
    reader.readAsDataURL(f);
    // clear input for next use
    fileInput.value = '';
  });

  // when saving new entry, attach temp attachments
  // modify form submit handler to move temp attachments to new record
  (function enhanceSubmitForTempAttachments(){
    const old = form.onsubmit;
    form.addEventListener('submit', (e)=>{
      // after default handler runs, move attachments if new
      setTimeout(()=>{
        if(!editingId){
          const temp = JSON.parse(sessionStorage.getItem('perla_temp_attach')||'[]');
          if(temp.length>0){
            // assign to first record (last unshift)
            const rec = transfers.find(t=>t.attachments !== undefined && t.attachments.length===0 && t.id);
            if(rec){
              rec.attachments = temp;
              save();
              sessionStorage.removeItem('perla_temp_attach');
              render();
            }
          }
        }
      }, 200);
    });
  })();

  // remove
  function removeRow(id){
    if(!confirm('Kaydı silmek istediğinizden emin misiniz?')) return;
    transfers = transfers.filter(t=>String(t.id)!==String(id));
    save();
    render();
  }

  // export CSV
  exportBtn.addEventListener('click', ()=>{
    const headers = ['id','operationTime','pickUpTime','transferType','flightNo','guestName','fromField','toField','pax','vehicleType','guide','notes','status'];
    const rows = [headers.join(',')];
    transfers.forEach(t=>{
      rows.push(headers.map(h=>'\"'+((t[h]||'')+'').replace(/\"/g,'\"\"')+'\"').join(','));
    });
    const blob = new Blob([rows.join('\n')], {type:'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'perla_transfers.csv'; a.click();
    URL.revokeObjectURL(url);
  });

  // import CSV
  importInput.addEventListener('change', (e)=>{
    const f = e.target.files && e.target.files[0];
    if(!f) return;
    const reader = new FileReader();
    reader.onload = function(ev){
      const text = ev.target.result;
      const lines = text.split('\n').map(l=>l.trim()).filter(Boolean);
      if(lines.length<2){ alert('CSV içinde veri bulunamadı'); return; }
      const headers = lines[0].split(',').map(h=>h.replace(/\"/g,'').trim());
      const data = lines.slice(1).map(line=>{
        // basic CSV split (assumes no newlines in fields)
        const cols = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || line.split(',');
        const obj = {};
        headers.forEach((h,i)=> obj[h]= (cols[i]||'').replace(/^"|"$/g,''));
        obj.id = obj.id || uid();
        return obj;
      });
      transfers = data.concat(transfers);
      save();
      render();
      importInput.value = '';
    };
    reader.readAsText(f);
  });

  // search/filter events
  [search, statusFilter, dateFilter].forEach(el=>{
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  // attach delegated click for opening attachments
  // initial demo data if empty
  if(!localStorage.getItem(STORAGE_KEY)){
    transfers = [
      {id:uid(), operationTime:new Date().toISOString().slice(0,16), pickUpTime:'', transferType:'Airport', flightNo:'TK123', guestName:'John Doe', fromField:'Antalya Airport', toField:'Perla Clinic', pax:1, vehicleType:'Car', guide:'Ali Y.', notes:'VIP', attachments:[], status:'Planned'},
      {id:uid(), operationTime:new Date(new Date().getTime()+86400000).toISOString().slice(0,16), pickUpTime:'', transferType:'Hotel Pickup', flightNo:'', guestName:'Maria', fromField:'Hotel XYZ', toField:'Perla Clinic', pax:2, vehicleType:'Shuttle', guide:'Ayse', notes:'', attachments:[], status:'Completed'}
    ];
    save();
  }

  // expose openEdit for action buttons
  window.openEdit = openEdit;

  // start (do not auto-show panel until login)
})();
