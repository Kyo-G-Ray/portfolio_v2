import { useState } from 'react';
import { CheckCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { timeStamp } from 'console';
import DOMPurify from 'dompurify';





export function ContactSection() {
  const [step, setStep] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    timeStamp: '',
    name: '',
    email: '',
    company: '',
    service: '',
    budget: '',
    timeline: '',
    message: '',
    hp:''
  });

// 1. errors stateの追加
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // 2. validateForm関数の作成
  const validateForm = () => {
    let newErrors: { [key: string]: string } = {};
    let isValid = true;

    // 例: 名前 (name) が必須
    if (!formData.name.trim()) {
      newErrors.name = 'お名前は必須です。';
      isValid = false;
    }

    // 例: メールアドレス (email) が必須かつ形式チェック
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!formData.email.trim()) {
      newErrors.email = 'メールアドレスは必須です。';
      isValid = false;
    }
    else if (!emailRegex.test(formData.email)) {
      newErrors.email = '有効なメールアドレスを入力してください。';
      isValid = false;
    }

    // 例: メッセージ (message) が必須
    if (!formData.message.trim()) {
      newErrors.message = 'お問い合わせ内容は必須です。';
      isValid = false;
    }

    setErrors(newErrors); // エラー情報を更新
    return isValid;
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();


    if (isSubmitting || !validateForm()) {
      return;
    }
    setIsSubmitting(true);


    try {
      const response = await fetch(

        import.meta.env.VITE_GAS_URL,
        {
          method: "POST",
          mode: "no-cors", // GAS側がCORS対応していないのでこれでOK
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      setIsSubmitted(true);
    } catch (error) {
      console.error("送信エラー:", error);
    } finally {
      // 処理が完了したらフラグを下ろす（成功・失敗に関わらず）
      setIsSubmitting(false); 
    }
  };

  const handleInputChange = (field: string, value: string) => {
    const sanitizedValue = DOMPurify.sanitize(value.trim()); // サニタイズ
    setFormData(prev => ({ ...prev, [field]: sanitizedValue }));
  };

  const artwork = <img className="card-art" src="/figs/contact.webp" alt="" />;

  if (isSubmitted) {
    return (
      <section id="contact" className="compact-contact contact-receipt">
        {artwork}
        <CheckCircle aria-hidden="true"/>
        <h2>お問い合わせありがとうございます</h2>
        <p>24時間以内にご返信させていただきます。</p>
        <Button onClick={() => { setStep(0); setIsSubmitted(false); }}>新しいお問い合わせ</Button>
      </section>
    );
  }

  return <section id="contact" className="compact-contact">
    {artwork}
    <small>CONTACT　{step+1} / 4</small>
    <h2>{['お名前とメール','ご相談の種類','ご予算と時期','ご相談内容'][step]}</h2>
    <form onSubmit={event=>{
      if(step<3){ event.preventDefault(); setStep(step+1); }
      else handleSubmit(event);
    }}>
      {step===0 && <>
        <label>お名前<Input required autoComplete="name" value={formData.name} onChange={e=>handleInputChange('name',e.target.value)}/></label>
        <label>メールアドレス<Input type="email" required autoComplete="email" value={formData.email} onChange={e=>handleInputChange('email',e.target.value)}/></label>
      </>}
      {step===1 && <>
        <label>会社名（任意）<Input value={formData.company} onChange={e=>handleInputChange('company',e.target.value)}/></label>
        <label>サービス<select required value={formData.service} onChange={e=>handleInputChange('service',e.target.value)}>
          <option value="">選択してください</option>
          {Object.entries({web:'Web・アプリ開発',ai:'AI開発',automation:'業務自動化',backend:'バックエンド・インフラ',consulting:'コンサルティング',other:'その他'}).map(([v,label])=><option key={v} value={v}>{label}</option>)}
        </select></label>
      </>}
      {step===2 && <>
        <label>ご予算（任意）<select value={formData.budget} onChange={e=>handleInputChange('budget',e.target.value)}>
          {['','50万円未満','50-100万円','100-300万円','300万円以上','要相談'].map(v=><option key={v} value={v}>{v || '未選択'}</option>)}
        </select></label>
        <label>希望納期（任意）<select value={formData.timeline} onChange={e=>handleInputChange('timeline',e.target.value)}>
          {['','1ヶ月以内','2-3ヶ月','3-6ヶ月','6ヶ月以上','要相談'].map(v=><option key={v} value={v}>{v || '未選択'}</option>)}
        </select></label>
      </>}
      {step===3 && <label>メッセージ<Textarea required value={formData.message} onChange={e=>handleInputChange('message',e.target.value)}/></label>}
      <input hidden aria-hidden="true" tabIndex={-1} value={formData.hp} onChange={e=>handleInputChange('hp',e.target.value)}/>
      <div className="contact-actions">
        {step>0 && <button type="button" disabled={isSubmitting} onClick={()=>setStep(step-1)}>戻る</button>}
        <button type="submit" className={step === 3 ? "contact-send" : undefined} disabled={isSubmitting}>{step<3?'次へ →':isSubmitting?'送信中…':'お問い合わせを送信'}{step === 3 && <span className="send-pac" aria-hidden="true" />}</button>
      </div>
    </form>
  </section>;
}
