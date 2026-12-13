import{uuid,allocateSeconds}from'./studio-model.js';
export const guideQuestions=[
 {key:'audience',brief:true,title:'你最想讓誰看見這支影片？',why:'先想像一個具體的人，故事才知道要對誰說。',hint:'他現在遇到什麼情況？為什麼這件事與他有關？',example:'每天忙到下班，仍覺得事情永遠做不完的人。'},
 {key:'message',brief:true,title:'他看完後，你最想讓他理解哪一件事？',why:'一支影片先說清楚一件事。其他重點可以先留在筆記。',hint:'先用平常說話的方式寫，不用想標語。',example:'停下來整理一下，才能知道下一步該往哪裡走。'},
 {key:'protagonist',title:'讓觀眾跟著誰，經歷這件事？',why:'主角可以是你、客戶、使用者，也可以是一個真實人物。',hint:'先說他是誰、正在做什麼，以及想得到什麼。',example:'一位準備提案的企劃，想把散亂的想法說清楚。'},
 {key:'obstacle',title:'他卡在哪裡？把困難寫成一個場景。',why:'觀眾需要看見問題，才會在意接下來的改變。',hint:'不要只寫「焦慮」。試著寫他會做的動作、說的話。',example:'他開著十幾個分頁，來回改了三次開頭，仍不敢按下寄出。'},
 {key:'stakes',title:'如果一直卡住，對他有什麼影響？',why:'這是觀眾願意繼續看的理由，不一定要很戲劇化。',hint:'會錯過什麼？影響誰？對他而言為什麼重要？',example:'明天就要提案，但同事至今不知道他到底想拍什麼。'},
 {key:'turn',title:'哪個具體行動，讓事情開始改變？',why:'轉折需要發生一件事，只有說「後來變好了」還不夠。',hint:'誰做了什麼？用了什麼方法？先拍得到，再談漂亮。',example:'他把所有想法寫在便條上，只挑出今天最想說的一句話。'},
 {key:'proof',title:'你要讓觀眾看見什麼，才相信真的改變了？',why:'用動作、前後差異或可核實的事實，支持想傳達的訊息。',hint:'有什麼真實畫面、使用過程或結果可以拍？不要填無法證明的功效。',example:'同事看完三張故事卡，就能說出影片的主角、問題和結尾。'},
 {key:'ending',title:'最後留下一個什麼畫面或一句話？',why:'讓結尾回應開頭，也回應你一開始想說的事。',hint:'主角最後有什麼不同？觀眾離開時帶走什麼？',example:'企劃關掉多餘的分頁，和同事拿著同一份分鏡走進現場。'},
 {key:'goal',brief:true,title:'觀眾看完後，可以做的下一步是什麼？',why:'理解、記住、嘗試或聯絡，先選一個最重要的結果。',hint:'如果只是想讓觀眾理解一個觀點，也是一個有效的目標。',example:'拿出一個拖了很久的想法，先寫下一句最想說的話。'}
];
export const noteBuckets=[['unsorted','還沒分類'],['audience','對誰說'],['message','想傳達的事'],['protagonist','人物'],['obstacle','困難／衝突'],['stakes','為什麼重要'],['turn','轉折／方法'],['proof','證據／可拍畫面'],['ending','結尾'],['goal','希望的行動']];
export function planning(doc){return doc.planning||{answers:{},notes:[]}}
export function ensurePlanning(doc){if(!doc.planning)doc.planning={answers:{},notes:[]};return doc.planning}
export function guideAnswer(doc,q){return String(q.brief?doc.brief[q.key]||'':planning(doc).answers[q.key]||'')}
export function addIdeaNotes(doc){const plan=ensurePlanning(doc),parts=String(doc.brief.idea||'').split(/\n+/).map(t=>t.trim()).filter(Boolean),seen=new Set(plan.notes.map(n=>n.text));let added=0;for(const text of parts){if(plan.notes.length>=100)break;if(!seen.has(text)){plan.notes.push({id:uuid(),text,bucket:'unsorted'});seen.add(text);added++}}return added}
export function useIdeaNote(doc,id,key){const plan=ensurePlanning(doc),note=plan.notes.find(n=>n.id===id),q=guideQuestions.find(q=>q.key===key);if(!note||!q)return false;const current=guideAnswer(doc,q),next=current.includes(note.text)?current:[current,note.text].filter(Boolean).join('\n\n');if(q.brief)doc.brief[key]=next;else plan.answers[key]=next;note.bucket=key;return true}
export function planningGaps(doc){return guideQuestions.filter(q=>!guideAnswer(doc,q).trim()).map(q=>({key:q.key,title:q.title}))}
export function buildGuidedBeats(doc){const a=planning(doc).answers,groups=[['認識主角',a.protagonist,'讓觀眾知道主角想要什麼。'],['遇到困難',[a.obstacle,a.stakes].filter(Boolean).join('\n'),'用具體情境，讓觀眾在意這個困難。'],['開始改變',a.turn,'讓轉折由一個具體行動發生。'],['看見不同',a.proof,'呈現可拍攝或可核實的差異。'],['留下回聲',a.ending,'用結尾回應核心訊息：'+(doc.brief.message||'待釐清')]],times=allocateSeconds(doc.brief.duration,groups.length);return groups.map(([title,action,hint],i)=>({id:uuid(),title,action:action||'',voice:'',purpose:hint,hint,seconds:times[i],origin:'guided-planning'}))}
