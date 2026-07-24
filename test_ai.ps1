$id = "f75656e6-071c-46ba-b284-9c3cde54d0bb"
$bodyBytes = [System.Text.Encoding]::UTF8.GetBytes("{`"startupId`":`"$id`"}")
$request = [System.Net.WebRequest]::Create("http://localhost:5000/api/ai/analyze-startup")
$request.Method = "POST"
$request.ContentType = "application/json"
$request.ContentLength = $bodyBytes.Length
$requestStream = $request.GetRequestStream()
$requestStream.Write($bodyBytes, 0, $bodyBytes.Length)
$requestStream.Close()
$response = $request.GetResponse()
$reader = New-Object System.IO.StreamReader($response.GetResponseStream())
$result = $reader.ReadToEnd()
Write-Host $result.Substring(0, [Math]::Min(3000, $result.Length))
