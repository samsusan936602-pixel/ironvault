async (page) => {
  await page.unrouteAll({behavior:'ignoreErrors'});
  // Browser-only fixtures: no payment API or card information leaves this test.
  const origin = 'http://localhost:3106';
  const id = 'VN0123456789abcdef';
  const token = 'a'.repeat(64);
  const identity = JSON.stringify([['glo-003',1,'Size','2XL']]);
  const item = {productId:'glo-003',name:'Test product',quantity:1,price:24.95,variant:{name:'Size',value:'2XL'},slug:'ridgecrest-gloves-forest',sku:'test',image:'/images/products/gloves/gloves-001.jpg'};
  let snapshot = {id,state:'pending',revision:1,updated:Date.now(),lastChecked:null,message:'Your payment is being verified. Please do not submit another payment.',subtotal:2495,shipping:795,tax:0,total:3290,cartIdentity:identity,items:[item]};
  let failStatus = false;
  let holdFirst = true;
  let release;
  let ready;
  const entered = new Promise(resolve=>{ready=resolve;});
  const gate = new Promise(resolve=>{release=resolve;});
  await page.route('https://js.authorize.net/**',route=>route.fulfill({contentType:'application/javascript',body:'window.Accept={dispatchData:function(){throw new Error("No card submissions in browser fixture test");}};'}));
  await page.route('**/api/payments/**',async route=>{
    const path = route.request().url().replace(origin,'').split('?')[0];
    if(path==='/api/payments/config') return route.fulfill({contentType:'application/json',body:JSON.stringify({apiLoginID:'fixture',clientKey:'fixture'})});
    if(path===`/api/payments/orders/${id}` && route.request().method()==='GET') {
      if(holdFirst){holdFirst=false;ready();await gate;}
      return route.fulfill({status:failStatus?503:200,contentType:'application/json',body:JSON.stringify(failStatus?{error:'Temporarily unavailable'}:{order:snapshot})});
    }
    throw new Error('Unexpected payment request: '+path);
  });
  await page.goto(origin+'/');
  await page.evaluate(({id,token,item})=>{
    sessionStorage.setItem('store-checkout-order',JSON.stringify({id,token,submitted:true}));
    localStorage.setItem('ironvault-cart',JSON.stringify({state:{items:[item],isOpen:false},version:0}));
  },{id,token,item});
  await page.goto(origin+'/checkout');
  await entered;
  await page.getByText('Restoring your previous order and checking its payment status…',{exact:true}).waitFor();
  if(await page.getByRole('button',{name:'Review order',exact:true}).count()) throw new Error('Restoration allows a second checkout');
  release();
  await page.getByText(snapshot.message,{exact:true}).waitFor();
  if(await page.getByRole('textbox',{name:'Card number',exact:true}).count()) throw new Error('Pending displays another payment form');
  // Induce failed refresh, then recover to a verified captured result.
  failStatus=true;
  await page.getByText('Payment status is temporarily unavailable.',{exact:false}).waitFor({timeout:25000});
  failStatus=false;
  snapshot={...snapshot,state:'captured',revision:3,lastChecked:Date.now(),message:'Payment confirmed. Your order has been received.'};
  await page.getByRole('button',{name:'Check status again',exact:true}).click();
  await page.getByText(snapshot.message,{exact:true}).waitFor();
  if(await page.getByText('Payment status is temporarily unavailable.',{exact:false}).count()) throw new Error('Recovered payment retains stale error');
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('ironvault-cart')).state.items.length===0);
  // A delayed old financial snapshot may not replace captured.
  snapshot={...snapshot,state:'created',revision:0,message:'Your order is ready for payment.'};
  await page.getByText('Payment status is temporarily unavailable.',{exact:false}).waitFor({timeout:25000});
  if(await page.getByRole('textbox',{name:'Card number',exact:true}).count()) throw new Error('Stale created snapshot restored payment');
  snapshot={...snapshot,state:'refunded',revision:5,lastChecked:Date.now(),message:'A refund has been recorded for this order. Contact support for details.'};
  await page.getByRole('button',{name:'Check status again',exact:true}).click();
  await page.getByText(snapshot.message,{exact:true}).waitFor();
  // Restore the previous success with a new cart; acknowledgement must protect it.
  snapshot={...snapshot,state:'captured',revision:6,message:'Payment confirmed. Your order has been received.'};
  await page.evaluate(item=>localStorage.setItem('ironvault-cart',JSON.stringify({state:{items:[item],isOpen:false},version:0})),item);
  await page.reload();
  await page.getByText(snapshot.message,{exact:true}).waitFor();
  if(await page.evaluate(()=>JSON.parse(localStorage.getItem('ironvault-cart')).state.items.length)!==1) throw new Error('New cart cleared by restored old payment');
  for (const [state,message] of [['declined','Your bank did not approve the payment. Try another card or contact your bank.'],['review','Your payment is being reviewed. Please do not submit another payment.']]) {
    snapshot={...snapshot,state,message,revision:snapshot.revision+1,lastChecked:Date.now()};
    await page.reload(); await page.getByText(message,{exact:true}).waitFor();
    const retry=await page.getByRole('button',{name:'Start a new payment attempt',exact:true}).count();
    if((state==='declined') !== !!retry) throw new Error('Retry policy incorrect for '+state);
  }
  await page.getByRole('button',{name:'View payment status',exact:true}).click();
  await page.getByRole('dialog').waitFor();
  await page.screenshot({path:'webhook-review-fixture.png',fullPage:false});
  return {fixtureOnly:true,restorationBlocked:true,pendingCannotRetry:true,recoveredStatusClearedWarning:true,staleCreatedRejected:true,refundShown:true,newCartPreserved:true,declineRetryAvailable:true,reviewRetryBlocked:true};
}
