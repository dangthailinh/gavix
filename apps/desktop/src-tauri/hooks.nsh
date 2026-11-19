!macro NSIS_HOOK_POSTINSTALL
  WriteRegStr HKCU "Software\Classes\gavix" "" "URL:GAVIX Launcher"
  WriteRegStr HKCU "Software\Classes\gavix" "URL Protocol" ""
  WriteRegStr HKCU "Software\Classes\gavix\shell\open\command" "" '"$INSTDIR\gavix-launcher.exe" "%1"'
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  ReadRegStr $0 HKCU "Software\Classes\gavix\shell\open\command" ""
  ${If} $0 == '"$INSTDIR\gavix-launcher.exe" "%1"'
    DeleteRegKey HKCU "Software\Classes\gavix"
  ${EndIf}
!macroend
