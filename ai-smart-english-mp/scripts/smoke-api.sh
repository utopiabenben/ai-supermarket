#!/usr/bin/env bash
set -euo pipefail
API=${API:-https://api.sharedao.site/api/v1}
SONG=${SONG:-https://song.sharedao.site}
PASS=0
FAIL=0

ok() { echo "PASS  $1"; PASS=$((PASS+1)); }
bad() { echo "FAIL  $1 — $2"; FAIL=$((FAIL+1)); }

check_json() {
  local name=$1 url=$2 expect=$3
  local body code
  body=$(curl -sS -w '\n%{http_code}' "$url" || true)
  code=$(echo "$body" | tail -1)
  body=$(echo "$body" | sed '$d')
  if [[ "$code" != "200" ]]; then bad "$name" "http $code"; return; fi
  if echo "$body" | python3 -c "import sys,json; d=json.load(sys.stdin); raise SystemExit(0 if ($expect) else 1)" 2>/dev/null; then
    ok "$name"
  else
    bad "$name" "body=$body"
  fi
}

check_json "api.health" "$API/health" "d.get('ok') is True"
check_json "song.health" "$SONG/api/health" "d.get('ok') is True and d.get('songs',0)>=30"
check_json "song.catalog" "$SONG/api/catalog" "d.get('count')==30 and len(d.get('items',[]))==30"

# login
LOGIN=$(curl -sS -X POST "$API/auth/login" -H 'Content-Type: application/json' \
  -d '{"email":"admin-a@example.com","password":"ChangeMe123","tenantSlug":"demo-a"}')
TOK=$(echo "$LOGIN" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d.get("accessToken",""))')
TENANT=$(echo "$LOGIN" | python3 -c 'import sys,json;d=json.load(sys.stdin);print((d.get("membership") or {}).get("tenantId",""))')
if [[ -n "$TOK" ]]; then ok "auth.login"; else bad "auth.login" "$LOGIN"; fi

# refresh
REF=$(echo "$LOGIN" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d.get("refreshToken",""))')
if [[ -n "$REF" ]]; then
  R=$(curl -sS -X POST "$API/auth/refresh" -H 'Content-Type: application/json' -d "{\"refreshToken\":\"$REF\"}")
  echo "$R" | python3 -c 'import sys,json;d=json.load(sys.stdin);raise SystemExit(0 if d.get("accessToken") else 1)' \
    && ok "auth.refresh" || bad "auth.refresh" "$R"
fi

# wechat invalid code → 401
WCODE=$(curl -sS -o /tmp/wx.json -w '%{http_code}' -X POST "$API/auth/wechat" \
  -H 'Content-Type: application/json' -d '{"code":"invalid_smoke_code","tenantSlug":"demo-a"}')
if [[ "$WCODE" == "401" || "$WCODE" == "400" ]]; then ok "auth.wechat.invalid_code($WCODE)"; else bad "auth.wechat" "http $WCODE $(cat /tmp/wx.json)"; fi

# entitlements
ENTS=$(curl -sS "$API/entitlements/me" -H "Authorization: Bearer $TOK")
echo "$ENTS" | python3 -c 'import sys,json;d=json.load(sys.stdin);raise SystemExit(0 if isinstance(d,list) else 1)' \
  && ok "entitlements.me(n=$(echo "$ENTS" | python3 -c 'import sys,json;print(len(json.load(sys.stdin)))'))" \
  || bad "entitlements.me" "$ENTS"

# applications + plans
APPS=$(curl -sS "$API/applications" -H "Authorization: Bearer $TOK")
APP=$(echo "$APPS" | python3 -c 'import sys,json;d=json.load(sys.stdin);print([a["id"] for a in d if a.get("applicationKey")=="ai-smart-english"][0])')
[[ -n "$APP" ]] && ok "applications.ai-smart-english" || bad "applications" "$APPS"
PLANS=$(curl -sS "$API/applications/$APP/plans" -H "Authorization: Bearer $TOK")
PLAN=$(echo "$PLANS" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(next(p["id"] for p in d if p.get("planCode")=="starter"))')
[[ -n "$PLAN" ]] && ok "plans.starter" || bad "plans" "$PLANS"

# tenant apps
TAPP=$(curl -sS "$API/tenants/$TENANT/apps" -H "Authorization: Bearer $TOK" \
  | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d[0]["id"])')
[[ -n "$TAPP" ]] && ok "tenants.apps" || bad "tenants.apps" "empty"

# learning.basic present (may already be subscribed)
HAS=$(echo "$ENTS" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(any(e.get("code")=="learning.basic" and not e.get("revokedAt") for e in d))')
if [[ "$HAS" == "True" ]]; then
  ok "entitlement.learning.basic"
else
  SUB=$(curl -sS -X POST "$API/subscriptions" -H "Authorization: Bearer $TOK" -H 'Content-Type: application/json' \
    -d "{\"tenantAppId\":\"$TAPP\",\"planId\":\"$PLAN\"}")
  ENTS2=$(curl -sS "$API/entitlements/me" -H "Authorization: Bearer $TOK")
  echo "$ENTS2" | python3 -c 'import sys,json;d=json.load(sys.stdin);raise SystemExit(0 if any(e.get("code")=="learning.basic" and not e.get("revokedAt") for e in d) else 1)' \
    && ok "subscribe→learning.basic" || bad "subscribe" "$SUB / $ENTS2"
fi

# speech endpoint existence (may 404 if not deployed — record as WARN not hard fail)
SCODE=$(curl -sS -o /tmp/speech.json -w '%{http_code}' -X POST "$API/../speech/assess" -H 'Content-Type: application/json' -d '{}' || true)
# also try configured path
SCODE2=$(curl -sS -o /tmp/speech2.json -w '%{http_code}' "$API/speech/assess" || true)
echo "INFO  speech.assess http=$SCODE2 body=$(head -c 120 /tmp/speech2.json 2>/dev/null || true)"

# song asset sample
SID=$(curl -sS "$SONG/api/catalog" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d["items"][0]["id"])')
CCODE=$(curl -sS -o /tmp/songc.json -w '%{http_code}' "$SONG/api/songs/$SID/content.json" || true)
if [[ "$CCODE" == "200" ]]; then ok "song.content.$SID"; else
  # fallback path used by factory
  CCODE2=$(curl -sS -o /tmp/songc.json -w '%{http_code}' "$SONG/songs/$SID/content.json" || true)
  if [[ "$CCODE2" == "200" ]]; then ok "song.content.path2.$SID"; else bad "song.content" "http $CCODE/$CCODE2"; fi
fi

echo
echo "RESULT pass=$PASS fail=$FAIL"
[[ "$FAIL" -eq 0 ]]
