; makensis -DNAME=… -DEXE=… -DVERSION=… -DID=… -DSRC=… -DICON=… -DOUT=… windows-setup.nsi
Unicode true
!include "MUI2.nsh"
!include "x64.nsh"
Name "${NAME}"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\${ID}-desktop"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 64
ManifestDPIAware true
!define MUI_ICON "${ICON}"
!define MUI_UNICON "${ICON}"
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}.exe"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\${ID}-desktop"
VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=1031 "ProductName" "${NAME}"
VIAddVersionKey /LANG=1031 "CompanyName" "Miroslav Bojanic"
VIAddVersionKey /LANG=1031 "LegalCopyright" "© 2026 Miroslav Bojanic"
VIAddVersionKey /LANG=1031 "FileDescription" "${NAME} Installation"
VIAddVersionKey /LANG=1031 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1031 "ProductVersion" "${VERSION}"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "German"
Function .onInit
 ${IfNot} ${RunningX64}
  MessageBox MB_ICONSTOP "Dieses Programm braucht ein 64-Bit-Windows (Windows 10 oder 11)."
  Abort
 ${EndIf}
FunctionEnd
; Läuft das Programm noch, erst normal schließen (es speichert dabei) und dann prüfen
!macro ZU un
Function ${un}Schliessen
 nochmal:
 nsExec::Exec 'taskkill /IM "${EXE}.exe"'
 Pop $0
 ${If} $0 == 0
  Sleep 3500
 ${EndIf}
 ${If} ${FileExists} "$INSTDIR\${EXE}.exe"
  ClearErrors
  FileOpen $1 "$INSTDIR\${EXE}.exe" a
  ${If} ${Errors}
   MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "${NAME} ist noch geöffnet. Bitte schließen und auf „Wiederholen“ klicken." IDRETRY nochmal
   Abort
  ${EndIf}
  FileClose $1
 ${EndIf}
FunctionEnd
!macroend
!insertmacro ZU ""
!insertmacro ZU "un."
Section
 Call Schliessen
 RMDir /r "$INSTDIR"
 SetOutPath "$INSTDIR"
 File /r "${SRC}/*"
 WriteUninstaller "$INSTDIR\Deinstallieren.exe"
 CreateShortcut "$SMPROGRAMS\${NAME}.lnk" "$INSTDIR\${EXE}.exe"
 CreateShortcut "$DESKTOP\${NAME}.lnk" "$INSTDIR\${EXE}.exe"
 WriteRegStr HKCU "${UNKEY}" "DisplayName" "${NAME}"
 WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VERSION}"
 WriteRegStr HKCU "${UNKEY}" "Publisher" "Miroslav Bojanic"
 WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\${EXE}.exe"
 WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Deinstallieren.exe"'
 WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
 WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
SectionEnd
; Die Daten des Nutzers (AppData\Roaming) bleiben beim Entfernen absichtlich erhalten
Section "Uninstall"
 Call un.Schliessen
 SetOutPath "$TEMP"
 RMDir /r "$INSTDIR"
 Delete "$SMPROGRAMS\${NAME}.lnk"
 Delete "$DESKTOP\${NAME}.lnk"
 DeleteRegKey HKCU "${UNKEY}"
SectionEnd
