!macro customUnInstall
  ${ifNot} ${isUpdated}
    nsExec::Exec 'schtasks /Delete /TN "Central de estudos - lembrete" /F'
  ${endIf}
!macroend
