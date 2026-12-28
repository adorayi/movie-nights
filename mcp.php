<?php
// Public stateless Streamable HTTP endpoint. Only the local public catalogue is read.
ini_set('display_errors','0');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Content-Type: application/json; charset=utf-8');
function respond($body, $status=200) {
    http_response_code($status);
    if ($body !== null) echo json_encode($body, JSON_UNESCAPED_SLASHES|JSON_UNESCAPED_UNICODE);
    exit;
}
$id=null;
function failRpc($code,$msg,$status=200) {
    global $id;
    respond(['jsonrpc'=>'2.0','id'=>$id,'error'=>['code'=>$code,'message'=>$msg]],$status);
}
function okRpc($result) {
    global $id;
    respond(['jsonrpc'=>'2.0','id'=>$id,'result'=>$result]);
}
function localData($file) {
    $data=json_decode(file_get_contents(__DIR__.'/'.$file));
    if (!is_array($data)) failRpc(-32603,'Catalogue unavailable',503);
    return $data;
}
$origin='https://movies.muhsinaire.com';
if (isset($_SERVER['HTTP_ORIGIN']) && $_SERVER['HTTP_ORIGIN']!==$origin) failRpc(-32600,'Origin denied',403);
if ($_SERVER['REQUEST_METHOD']!=='POST') {
    header('Allow: POST');
    failRpc(-32600,'Use POST for JSON-RPC',405);
}
if (strtolower(trim(explode(';',$_SERVER['CONTENT_TYPE']??'')[0]))!=='application/json') failRpc(-32600,'Use application/json',415);
$raw=file_get_contents('php://input',false,null,0,16385);
if (strlen($raw)>16384) failRpc(-32600,'Request too large',413);
$msg=json_decode($raw,false,32);
if (json_last_error()!==JSON_ERROR_NONE) failRpc(-32700,'Parse error',400);
if (!is_object($msg) || ($msg->jsonrpc??'')!=='2.0') failRpc(-32600,'Invalid request',400);
if (!isset($msg->method) && isset($msg->id) && (property_exists($msg,'result')||isset($msg->error))) respond(null,202);
if (!is_string($msg->method??null)) failRpc(-32600,'Method required',400);
if (!property_exists($msg,'id')) respond(null,202);
if (!is_int($msg->id) && !is_string($msg->id)) failRpc(-32600,'Invalid ID',400);
$id=$msg->id;
$params=$msg->params??new stdClass();
if (!is_object($params)) failRpc(-32602,'Expected an object');
$versions=['2025-11-25','2025-06-18','2025-03-26'];
if (isset($_SERVER['HTTP_MCP_PROTOCOL_VERSION']) && !in_array($_SERVER['HTTP_MCP_PROTOCOL_VERSION'],$versions,true)) failRpc(-32600,'Unsupported protocol version',400);
$info=['name'=>'muhsinaire-movie-nights','version'=>'1.0.0'];
switch ($msg->method) {
case 'initialize':
    $version=$params->protocolVersion??'';
    okRpc(['protocolVersion'=>in_array($version,$versions,true)?$version:$versions[0],'serverInfo'=>$info,'capabilities'=>['tools'=>['listChanged'=>false]]]);
case 'ping': okRpc(new stdClass());
case 'tools/list': okRpc(['tools'=>localData('tools.json')]);
case 'tools/call':
    $tool=localData('tools.json')[0];
    if (($params->name??null)!==$tool->name) failRpc(-32602,'Unknown tool');
    $a=property_exists($params,'arguments')?$params->arguments:new stdClass();
    if (!is_object($a)) failRpc(-32602,'Invalid arguments');
    foreach ($a as $k=>$v) {
        $rule=$tool->inputSchema->properties->$k??null;
        if (!$rule || ($rule->type==='integer'
            ? !is_int($v)||$v<$rule->minimum||$v>$rule->maximum
            : !is_string($v)||preg_match_all('/./us',$v)>$rule->maxLength)) failRpc(-32602,'Invalid filter');
    }
    $q=trim($a->title??'');
    $rows=[];
    foreach (localData('catalogue.json') as $f) {
        if ($f->selection!=='pick'||$f->age>($a->age??120)||$f->min>($a->minutes??600)) continue;
        if ($q!=='' && stripos($f->title,$q)===false) continue;
        $rows[]=['title'=>$f->title,'year'=>$f->year,'suggestedAge'=>$f->age,'minutes'=>$f->min,
          'summary'=>$f->story,'note'=>$f->note,'url'=>$origin.'/films/'.$f->slug.'/'];
    }
    $data=['total'=>count($rows),'results'=>array_slice($rows,$a->offset??0,10)];
    okRpc(['content'=>[['type'=>'text','text'=>json_encode($data,JSON_UNESCAPED_SLASHES|JSON_UNESCAPED_UNICODE)]]]);
default: failRpc(-32601,'Method not found');
}
