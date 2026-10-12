async (page) => {
  await page.unrouteAll({behavior:'ignoreErrors'});
  const origin='http://localhost:3106',id='VNabcdef0123456789',token='a'.repeat(64);
  const item={productId:'glo-003',quantity:1,price:24.95,name:'Test item',variant:{name:'Size',value:'2XL'}};
  const order={id,state:'created',revision:0,updated:Date.now(),lastChecked:null,message:'Your order is ready for payment.',subtotal:2495,shipping:795,tax:0,total:3290,cartIdentity:JSON.stringify([['glo-003',1,'Size','2XL']]),items:[item]};
  let charges=0;
  await page.route('https://js.authorize.net/**',route=>route.fulfill({contentType:'application/javascript',body:'window.Accept={dispatchData:(_data,cb)=>{window.__releaseTokenization=()=>cb({messages:{resultCode:"Error"}});}};'}));
  await page.route('**/api/payments/**',route=>{
    const url=route.request().url();
    if(url.endsWith('/pay')){charges++; throw new Error('No charge request permitted for tokenization error');}
    return route.fulfill({contentType:'application/json',body:JSON.stringify(url.endsWith('/config')?{apiLoginID:'fixture',clientKey:'fixture'}:{order})});
  });
  await page.goto(origin+'/');
  await page.evaluate(({id,token,item})=>{sessionStorage.setItem('store-checkout-order',JSON.stringify({id,token}));localStorage.setItem('ironvault-cart',JSON.stringify({state:{items:[item],isOpen:false},version:0}));},{id,token,item});
  await page.goto(origin+'/checkout');
  await page.getByRole('textbox',{name:'Card number',exact:true}).waitFor();
  // Deliberately invalid fixture card, intercepted entirely in browser memory.
  await page.getByRole('textbox',{name:'Card number',exact:true}).fill('0000000000000000');
  await page.getByRole('textbox',{name:'Expiry month',exact:true}).fill('12');
  await page.getByRole('textbox',{name:'Expiry year',exact:true}).fill('2030');
  await page.getByLabel('Security code',{exact:true}).fill('000');
  await page.getByRole('button',{name:'Pay $32.90 USD',exact:true}).click();
  await page.getByRole('dialog').getByText('Verifying your payment details…',{exact:true}).waitFor();
  await page.evaluate(()=>window.__releaseTokenization());
  await page.getByRole('dialog').getByText('No payment has been submitted.',{exact:false}).waitFor();
  if(await page.getByRole('textbox',{name:'Card number',exact:true}).inputValue()!=='') throw new Error('Card data not cleared');
  if(charges!==0) throw new Error('Charge submitted after tokenization failed');
  await page.screenshot({path:'payment-validation-fixture.png',fullPage:false});
  return {fixtureOnly:true,immediateProgressDialog:true,validationFailureExplained:true,cardFieldsCleared:true,chargeRequests:charges};
}
