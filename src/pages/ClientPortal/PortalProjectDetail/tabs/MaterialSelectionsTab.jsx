import { useEffect, useState } from 'react';
import * as portalApi from '../../../../services/portalApi';
import { usePortalI18n } from '../../../../i18n/portalI18n';
import MaterialSelectionForm, { MaterialSignatures } from '../../../../components/MaterialSelection/MaterialSelectionForm';
import SignaturePad from '../../../../components/SignaturePad/SignaturePad';

export default function MaterialSelectionsTab({ project }) {
    const { t } = usePortalI18n();
    const [records,setRecords] = useState(null);
    const [selected,setSelected] = useState(null);
    const [error,setError] = useState('');
    const [revision,setRevision] = useState(0);
    useEffect(() => {
        let cancelled = false;
        portalApi.fetchMaterialSelections(project.id).then(data => { if(!cancelled) setRecords(data.data); }).catch(e=>{ if(!cancelled) setError(e.message); });
        return ()=>{ cancelled=true; };
    },[project.id,revision]);
    if(selected) return <SelectionEditor key={selected} project={project} id={selected} onBack={()=>{setSelected(null);setRevision(v=>v+1);}} />;
    return <div className="material-page">
        <h2>{t('mat.title')}</h2>
        <p>{t('mat.sub')}</p>
        {error && <p role="alert" className="material-error">{error}</p>}
        {!records && !error && <p role="status">{t('mat.loading')}</p>}
        {records?.length===0 && <p>{t('mat.none')}</p>}
        {records?.map(s=><section key={s.id} className="material-group">
            <h3>{s.title}</h3><p>{s.kind==='selection' && s.category ? t(`mat.cat.${s.category}`)+' · ' : ''}{s.status==='submitted'?t('mat.submitted'):s.status==='confirmed'?t('mat.confirmed'):t('mat.draft')}{s.parent_id ? t('mat.changeOrderFor', { id: s.parent_id }) : ''}</p>
            <button type="button" className="material-button" onClick={()=>setSelected(s.id)}>{s.status==='draft'?t('mat.complete'):t('mat.view')}</button>
        </section>)}
    </div>;
}

function SelectionEditor({ project,id,onBack }) {
    const { t } = usePortalI18n();
    const [record,setRecord]=useState(null);
    const [references,setReferences]=useState({});
    const [answers,setAnswers]=useState({});
    const [dirty,setDirty]=useState(false);
    const [error,setError]=useState('');
    const [message,setMessage]=useState('');
    const [busy,setBusy]=useState(false);
    const [name,setName]=useState('');
    const [signature,setSignature]=useState(null);
    const [agreement,setAgreement]=useState(false);
    const [conflict,setConflict]=useState(false);
    useEffect(()=>{
        let cancelled=false;
        portalApi.fetchMaterialSelection(project.id,id).then(data=>{
            if(!cancelled){setRecord(data.selection);setAnswers(data.selection.answers||{});setReferences(data.references);}
        }).catch(e=>{if(!cancelled)setError(e.message);});
        return ()=>{cancelled=true;};
    },[project.id,id]);
    useEffect(()=>{
        const warn=e=>{if(dirty){e.preventDefault();e.returnValue='';}};
        window.addEventListener('beforeunload',warn);
        return ()=>window.removeEventListener('beforeunload',warn);
    },[dirty]);
    const back=()=>{if(!dirty||confirm(t('mat.leave')))onBack();};
    const save=async(sign=false)=>{
        if(sign && (!name.trim()||!signature||!agreement)){setError(t('mat.missing'));return;}
        if(sign && !confirm(t('mat.confirmSign')))return;
        setBusy(true);setError('');setMessage('');
        try{
            const payload={answers,version:record.version};
            const data=sign
                ? await portalApi.signMaterialSelection(project.id,id,{...payload,name,signature,agreement})
                : await portalApi.saveMaterialSelection(project.id,id,payload);
            setRecord(data.selection);setAnswers(data.selection.answers);setDirty(false);setMessage(data.message);
        }catch(e){setError(e.message);if(e.status===409)setConflict(true);}
        finally{setBusy(false);}
    };
    if(!record)return <div><button className="material-button" onClick={back}>{t('mat.back')}</button><p role={error?'alert':'status'}>{error||t('mat.loadingForm')}</p></div>;
    return <div className="material-page">
        <button type="button" className="material-button" disabled={busy} onClick={back}>{t('mat.back')}</button>
        <h1>{record.title}</h1>
        <p>{project.name} · {t('mat.form', { id: record.id })} · {record.status==='submitted'?t('mat.submitted'):record.status==='confirmed'?t('mat.confirmed'):t('mat.draft')}</p>
        {error&&<p role="alert" className="material-error">{error}</p>}
        {conflict&&<p>{t('mat.conflict')}</p>}
        {message&&<p role="status" className="material-success">{message}</p>}
        <MaterialSelectionForm selection={record} answers={answers} references={references} disabled={busy||record.status!=='draft'||conflict}
            onChange={(key,value)=>{setAnswers(v=>({...v,[key]:value}));setDirty(true);setMessage('');}} />
        {record.status==='draft'&&<div className="material-actions">
            <button type="button" className="material-primary" disabled={busy||conflict} onClick={()=>save()}>{busy?t('common.saving'):t('mat.saveDraft')}</button><span>{dirty?t('mat.unsaved'):t('mat.saved')}</span>
        </div>}
        <section className="material-acknowledgment">
            <h3>{record.kind==='change_order'?t('mat.coApproval'):t('mat.ack')}</h3>
            <ol>{record.acknowledgment.map((text,i)=><li key={i}>{text}</li>)}</ol>
            {record.status==='draft'&&<fieldset disabled={busy||conflict}>
                <label>{t('common.fullName')}<input className="material-input" maxLength={255} value={name} onChange={e=>setName(e.target.value)} autoComplete="name" /></label>
                <p>{t('mat.draw')}</p><SignaturePad onChange={setSignature} />
                <label><input type="checkbox" checked={agreement} onChange={e=>setAgreement(e.target.checked)} /> {t('mat.agree')}</label>
                <div className="material-actions"><button type="button" className="material-primary" disabled={busy||conflict} onClick={()=>save(true)}>{t('mat.sign')}</button></div>
            </fieldset>}
        </section>
        <MaterialSignatures selection={record} />
    </div>;
}
