package com.kalkkil

import android.os.Build
import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.kalkkil.theme.ThemeClock

class MainActivity : ReactActivity() {

  /**
   * Tema, JS yüklenmeden önce güneşe göre seçilir (ThemeClock): pencere zemini
   * splash olduğu için açılışta yanlış renkte bir kare görünmez. API 33+ aynı
   * tema bir sonraki soğuk açılışın sistem splash'i için de kaydedilir.
   *
   * Prevent fragment restore crash with react-native-screens.
   * When Android restores the activity after being killed, it tries to
   * restore the fragment state, but ScreenFragment throws.
   * Passing null prevents this — React Native manages its own state.
   */
  override fun onCreate(savedInstanceState: Bundle?) {
    val theme = if (ThemeClock.isNight(this)) R.style.AppTheme_Dark else R.style.AppTheme_Light
    setTheme(theme)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      splashScreen.setSplashScreenTheme(theme)
    }
    super.onCreate(null)
  }

  /**
   * Returns the name of the main component registered from JavaScript.
   */
  override fun getMainComponentName(): String = "KalkKil"

  /**
   * Returns the instance of the [ReactActivityDelegate].
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)
}
