$ErrorActionPreference = 'Stop'
$base = 'http://127.0.0.1:18080/api'
function Show($label, $obj) { Write-Output ("== " + $label + " =="); Write-Output ($obj | ConvertTo-Json -Depth 6 -Compress) }

Show 'health' (Invoke-RestMethod "$base/health")
Show 'stats' (Invoke-RestMethod "$base/stats")
$pub = Invoke-RestMethod "$base/requests?public=true"
Write-Output ("== requests public count=" + $pub.Count + " first=" + $pub[0].id + " masked=" + $pub[0].reporterName + "/" + $pub[0].reporterPhone + " ==")
$detail = Invoke-RestMethod "$base/requests/RGV-2026-002"
Write-Output ("== detail 002 status=" + $detail.status + " audit=" + $detail.auditTrail.Count + " urgency=" + $detail.urgency.level + "/" + $detail.urgency.score + " ==")

$body = @{
  title = 'Uji evakuasi warga terdampak banjir di RT 09'
  category = 'EVAKUASI'; disasterType = 'Banjir'; district = 'Kel. Sukamaju'
  address = 'Jl. Uji Coba RT 09'; reporterName = 'Penguji Sistem'; reporterPhone = '081299988877'
  affectedCount = 20; vulnerableGroups = @('lansia','balita'); severity = 'darurat'
  description = 'Pengujian alur penuh dari pengajuan sampai konfirmasi warga selesai.'
  resourceId = 'RES-BLANKET'; resourceQty = 5
} | ConvertTo-Json
$created = Invoke-RestMethod "$base/requests" -Method Post -ContentType 'application/json' -Body $body
Write-Output ("== created " + $created.id + " urgency=" + $created.urgency.level + "/" + $created.urgency.score + " sla=" + $created.urgency.slaHours + " status=" + $created.status + " ==")
$id = $created.id

function Transition($payload) {
  Invoke-RestMethod "$base/requests/$id/transition" -Method Post -ContentType 'application/json' -Body ($payload | ConvertTo-Json -Depth 5)
}
$r = Transition @{ action='VERIFY_L1'; roleId='kelurahan'; note='Data terverifikasi di lapangan.' }
Write-Output ("== VERIFY_L1 -> " + $r.request.status + " ==")
$stockBefore = (Invoke-RestMethod "$base/resources" | Where-Object { $_.id -eq 'RES-BLANKET' }).stock
$r = Transition @{ action='APPROVE_L2'; roleId='bpbd'; assignedTeam='Tim Reaksi Cepat Alpha'; note='Disetujui, stok dialokasikan.' }
$stockAfter = ($r.resources | Where-Object { $_.id -eq 'RES-BLANKET' }).stock
Write-Output ("== APPROVE_L2 -> " + $r.request.status + " stock RES-BLANKET " + $stockBefore + "->" + $stockAfter + " ==")
try {
  Transition @{ action='SUBMIT_EVIDENCE'; roleId='petugas'; evidence=@{ caption='tanpa foto' } } | Out-Null
  Write-Output '== SUBMIT_EVIDENCE tanpa foto: TIDAK ditolak (BUG) =='
} catch {
  Write-Output ("== SUBMIT_EVIDENCE tanpa foto ditolak: " + $_.ErrorDetails.Message + " ==")
}
$r = Transition @{ action='SUBMIT_EVIDENCE'; roleId='petugas'; evidence=@{ imageUrl='/images/evidence-aid.jpg'; caption='Bantuan diserahkan ke warga RT 09.' } }
Write-Output ("== SUBMIT_EVIDENCE -> " + $r.request.status + " ==")
$r = Transition @{ action='CONFIRM_DONE'; roleId='warga'; note='Sudah diterima, terima kasih.' }
Write-Output ("== CONFIRM_DONE -> " + $r.request.status + " audit=" + $r.request.auditTrail.Count + " ==")

$patched = Invoke-RestMethod "$base/resources/RES-TENT" -Method Patch -ContentType 'application/json' -Body (@{ addStock=3; roleId='bpbd' } | ConvertTo-Json)
Write-Output ("== PATCH RES-TENT stock=" + $patched.stock + " capacity=" + $patched.capacity + " ==")
$chat = Invoke-RestMethod "$base/chat" -Method Post -ContentType 'application/json' -Body (@{ message='Cek tiket RGV-2026-002'; activeRole='warga' } | ConvertTo-Json)
Write-Output ("== chat reply first line: " + ($chat.reply -split "`n")[0] + " ==")
$reset = Invoke-RestMethod "$base/reset" -Method Post -ContentType 'application/json' -Body '{}'
Write-Output ("== reset ok=" + $reset.ok + " requests=" + $reset.requests.Count + " resources=" + $reset.resources.Count + " ==")
Show 'stats after reset' (Invoke-RestMethod "$base/stats")
