!ifndef BUILD_UNINSTALLER
  Var cleanupOldData
!endif

!macro customInit
  ${IfNot} ${Silent}
    InitPluginsDir
    File /oname=$PLUGINSDIR\cleanup-old-data.ps1 "${PROJECT_DIR}\packaging\windows-cleanup.ps1"
    StrCpy $R0 0
    ${If} ${FileExists} "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
      StrCpy $R0 10
    ${Else}
      ExecWait '"$SYSDIR\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File "$PLUGINSDIR\cleanup-old-data.ps1" -Mode Detect -UserDataDirectory "$APPDATA\Music Trainer Pro" -LocalRuntimeDirectory "$LOCALAPPDATA\Music Trainer Pro"' $R0
    ${EndIf}

    ${If} $R0 == 10
      MessageBox MB_YESNO|MB_ICONEXCLAMATION|MB_DEFBUTTON2 "A previous Music Trainer Pro installation or its data was found.$\r$\n$\r$\nYes: remove Music Trainer Pro settings, practice history, downloaded models and Python runtime, and saved conversions/stems managed by the app. No: keep app data and continue the update.$\r$\n$\r$\nUnrelated files in your library folders will be left untouched. This cleanup cannot be undone." IDYES cleanOldData
      Goto done

      cleanOldData:
      StrCpy $cleanupOldData "true"
      done:
    ${ElseIf} $R0 != 0
      MessageBox MB_OK|MB_ICONSTOP "Music Trainer Pro could not check for previous data (error $R0). Setup will stop without deleting anything."
      Abort
    ${EndIf}
  ${EndIf}
!macroend

!macro customInstall
  ${If} $cleanupOldData == "true"
    ExecWait '"$SYSDIR\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File "$PLUGINSDIR\cleanup-old-data.ps1" -Mode Clean -UserDataDirectory "$APPDATA\Music Trainer Pro" -LocalRuntimeDirectory "$LOCALAPPDATA\Music Trainer Pro"' $R0
    ${If} $R0 != 0
      MessageBox MB_OK|MB_ICONSTOP "The new application files were installed, but previous Music Trainer Pro data could not be fully cleaned (error $R0). Run setup again to retry cleanup."
      Abort
    ${EndIf}
  ${EndIf}
!macroend
